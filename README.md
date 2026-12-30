# AWS Lambda

A small test to see how AWS Lambda handles multiple requests at the same time without having to provision additional servers.

The function simulates a report that takes three seconds to generate. Each execution environment has its own ID and request counter, making it easy to see when Lambda creates additional environments and when it reuses them.

## Running the test

1. Create a private Lambda event function named `scaling-lab` with a Node.js runtime, 128 MB of memory and a 10-second timeout.
2. Copy `index.mjs` into the Lambda code editor and deploy it.
3. Run the script from AWS CloudShell or a terminal with the AWS CLI, jq, and permission to invoke the function.

```bash
bash test.sh
```

The script sends 10 requests concurrently, prints the elapsed time and counts the unique execution environments.

In the Lambda console, open **Monitor** to see the corresponding CloudWatch metrics: invocations, concurrent executions, duration and errors.

With enough available concurrency, Lambda can process the requests in parallel rather than waiting for each report to finish before starting the next. No load balancer or extra servers are configured for this test.

Delete the test function and its CloudWatch log group when finished to avoid unnecessary charges.
