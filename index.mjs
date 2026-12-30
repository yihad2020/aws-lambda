import { randomUUID } from "node:crypto";

const instanceId = randomUUID();
let processedRequests = 0;

export const handler = async (event, context) => {
    const startedAt = new Date().toISOString();
    processedRequests++;

    // Simulate a report that takes 3 seconds to generate.
    await new Promise(resolve => setTimeout(resolve, 3000));

    const result = {
        message: "Report generated successfully",
        jobId: event.jobId,
        instanceId,
        processedRequests,
        requestId: context.awsRequestId,
        startedAt,
        completedAt: new Date().toISOString()
    };

    console.log(JSON.stringify(result));
    return result;
};
