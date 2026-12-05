/**
 * Skrip Uji Beban Sederhana (POV Software Engineer: "Uji beban sebelum menjanjikan kapasitas")
 * Jalankan: node infra/scripts/load-test.mjs http://localhost:3000/api/courses 50 10
 */

const targetUrl = process.argv[2] || "http://localhost:3000";
const totalRequests = Number(process.argv[3] || 50);
const concurrency = Number(process.argv[4] || 10);

async function runLoadTest() {
  console.log(`Memulai uji beban: ${totalRequests} request (concurrency=${concurrency}) -> ${targetUrl}`);
  const latencies = [];
  let success = 0;
  let failed = 0;
  let index = 0;

  async function worker() {
    while (index < totalRequests) {
      const current = index++;
      const start = performance.now();
      try {
        const res = await fetch(targetUrl);
        await res.arrayBuffer();
        const elapsed = performance.now() - start;
        latencies.push(elapsed);
        if (res.ok) success++;
        else failed++;
      } catch (err) {
        failed++;
        latencies.push(performance.now() - start);
      }
      if ((current + 1) % 10 === 0) {
        process.stdout.write(`.`);
      }
    }
  }

  const startAll = performance.now();
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const totalTimeMs = performance.now() - startAll;

  latencies.sort((a, b) => a - b);
  const p50 = latencies[Math.floor(latencies.length * 0.5)] || 0;
  const p95 = latencies[Math.floor(latencies.length * 0.95)] || 0;
  const avg = latencies.reduce((a, b) => a + b, 0) / (latencies.length || 1);

  console.log("\n=== Hasil Uji Beban ===");
  console.log(`Sukses        : ${success}/${totalRequests}`);
  console.log(`Gagal         : ${failed}/${totalRequests}`);
  console.log(`Total Waktu   : ${(totalTimeMs / 1000).toFixed(2)}s`);
  console.log(`Rata-rata     : ${avg.toFixed(1)} ms`);
  console.log(`Latency P50   : ${p50.toFixed(1)} ms`);
  console.log(`Latency P95   : ${p95.toFixed(1)} ms`);
}

runLoadTest();
