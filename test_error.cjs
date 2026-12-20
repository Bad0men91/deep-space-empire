const lastError = new Error('{"error":{"code":429,"message":"Your prepayment credits are depleted."}}');
if (lastError?.message?.includes("429") || lastError?.message?.includes("RESOURCE_EXHAUSTED") || lastError?.message?.includes("depleted")) {
  console.log("CAUGHT!");
} else {
  console.log("NOT CAUGHT!");
}
