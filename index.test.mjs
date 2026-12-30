
import {
    jest,
    describe,
    test,
    expect,
    beforeEach,
    afterEach
} from "@jest/globals";

let handler;

beforeEach(async () => {
    jest.resetModules();
    jest.useFakeTimers();

    jest.spyOn(console, "log")
        .mockImplementation(() => {});

    ({ handler } = await import("./index.mjs"));
});

afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
});

async function invoke(jobId, requestId) {
    const promise = handler(
        { jobId },
        { awsRequestId: requestId }
    );

    await jest.advanceTimersByTimeAsync(3000);

    return promise;
}

describe("AWS Lambda handler", () => {

    test("generates a report successfully", async () => {
        const result = await invoke(1, "request-1");

        expect(result.message).toBe(
            "Report generated successfully"
        );
    });

    test("preserves request information", async () => {
        const result = await invoke(5, "request-5");

        expect(result.jobId).toBe(5);
        expect(result.requestId).toBe("request-5");
    });

    test("reuses the execution environment identifier", async () => {
        const first = await invoke(1, "request-1");
        const second = await invoke(2, "request-2");

        expect(first.instanceId).toBe(second.instanceId);
    });

    test("increments the request counter", async () => {
        const first = await invoke(1, "request-1");
        const second = await invoke(2, "request-2");

        expect(first.processedRequests).toBe(1);
        expect(second.processedRequests).toBe(2);
    });

    test("simulates three seconds of processing", async () => {
        const result = await invoke(1, "request-1");

        const duration =
            new Date(result.completedAt).getTime() -
            new Date(result.startedAt).getTime();

        expect(duration).toBe(3000);
    });

    test("logs the result", async () => {
        const result = await invoke(1, "request-1");

        expect(console.log).toHaveBeenCalledWith(
            JSON.stringify(result)
        );
    });
});
