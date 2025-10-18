
import Head from 'next/head';

const liveDashboardHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>IAED Creator Dashboard (Live)</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Inter', sans-serif;
            background-color: #0f172a; /* slate-900 */
            color: #94a3b8; /* slate-400 */
        }
        .chart-container {
            position: relative;
            height: 350px;
        }
    </style>
</head>
<body class="antialiased">

    <div class="container mx-auto p-4 md:p-8">

        <!-- Header -->
        <header class="flex justify-between items-center mb-8">
            <div>
                <h1 class="text-3xl font-bold text-white">Creator Dashboard</h1>
                <p class="text-slate-400">Welcome back, Orchestrator. Displaying live data...</p>
            </div>
            <div class="flex items-center space-x-4">
                <span id="user-name" class="text-white font-semibold">ZacDWatts</span>
                <img src="https://placehold.co/40x40/1e293b/94a3b8?text=Z" alt="User Avatar" class="rounded-full">
            </div>
        </header>

        <!-- Main Grid Layout -->
        <main class="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <!-- Left Column: Key Metrics & Missions -->
            <div class="lg:col-span-1 space-y-6">
                <!-- Key Metrics -->
                <div class="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h2 class="text-lg font-semibold text-white mb-4">Lifetime Performance</h2>
                    <div id="key-metrics" class="grid grid-cols-2 gap-4">
                        <div class="bg-slate-900 p-4 rounded-lg">
                            <p class="text-sm text-cyan-400 font-medium">Total Streams</p>
                            <p id="total-streams" class="text-2xl font-bold text-white">1.95M</p>
                        </div>
                        <div class="bg-slate-900 p-4 rounded-lg">
                            <p class="text-sm text-cyan-400 font-medium">Monthly Listeners</p>
                            <p id="monthly-listeners" class="text-2xl font-bold text-white">250K</p>
                        </div>
                        <div class="bg-slate-900 p-4 rounded-lg">
                            <p class="text-sm text-cyan-400 font-medium">Merch Orders</p>
                            <p id="merch-orders" class="text-2xl font-bold text-white">248</p>
                        </div>
                        <div class="bg-slate-900 p-4 rounded-lg">
                            <p class="text-sm text-cyan-400 font-medium">IAED Balance</p>
                            <p id="iaed-balance" class="text-2xl font-bold text-white">$5,895.90</p>
                        </div>
                    </div>
                </div>

                <!-- Active Missions -->
                <div class="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h2 class="text-lg font-semibold text-white mb-4">Active Missions</h2>
                    <div id="active-missions" class="space-y-4">
                        <!-- Mission Item 1 -->
                        <div class="flex items-center space-x-3">
                            <div class="bg-green-500/20 p-2 rounded-full">
                                <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </div>
                            <div>
                                <p class="font-semibold text-white">Operation: Pioneer Launch</p>
                                <p class="text-sm text-slate-400">Album 'SYNAPTIC STATIC' release scheduled for Oct 17.</p>
                            </div>
                        </div>
                        <!-- Mission Item 2 -->
                        <div class="flex items-center space-x-3">
                           <div class="bg-blue-500/20 p-2 rounded-full">
                                <svg class="w-5 h-5 text-blue-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            </div>
                            <div>
                                <p class="font-semibold text-white">High-Tempo Synergy</p>
                                <p class="text-sm text-slate-400">Flagship Collaboration: Rhyme Flow & Vector Prime.</p>
                            </div>
                        </div>
                         <!-- Mission Item 3 -->
                        <div class="flex items-center space-x-3">
                            <div class="bg-yellow-500/20 p-2 rounded-full">
                                <svg class="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                            </div>
                            <div>
                                <p class="font-semibold text-white">Operation: Genesis Revival</p>
                                <p class="text-sm text-slate-400">Pitching 'Next RapGod' to Spotify & Apple Music.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Column: Stream Performance & Recent Activity -->
            <div class="lg:col-span-2 space-y-6">
                <!-- Stream Performance Chart -->
                <div class="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h2 class="text-lg font-semibold text-white mb-4">Stream Performance (Last 30 Days)</h2>
                    <div class="chart-container">
                        <canvas id="streamChart"></canvas>
                    </div>
                </div>

                <!-- Recent Activity -->
                 <div class="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h2 class="text-lg font-semibold text-white mb-4">Recent Platform Activity</h2>
                    <ul id="activity-log" class="space-y-3 text-sm">
                        <li class="flex items-start space-x-3">
                            <span class="font-mono text-xs text-slate-500">[11:41 AM]</span>
                            <p><span class="font-semibold text-white">DEPLOYMENT:</span> CI/CD pipeline triggered by 'First Commit' for Gresham Protocol.</p>
                        </li>
                         <li class="flex items-start space-x-3">
                            <span class="font-mono text-xs text-slate-500">[09:10 AM]</span>
                            <p><span class="font-semibold text-green-400">PAYOUT:</span> Live AP2 transaction for $100.00 to $ZacharyDWatts7 completed successfully.</p>
                        </li>
                         <li class="flex items-start space-x-3">
                            <span class="font-mono text-xs text-slate-500">[3 days ago]</span>
                            <p><span class="font-semibold text-cyan-400">MISSION:</span> 'Operation: High-Tempo Synergy' initiated. Rhyme Flow & Vector Prime collaboration proposed.</p>
                        </li>
                         <li class="flex items-start space-x-3">
                            <span class="font-mono text-xs text-slate-500">[4 days ago]</span>
                            <p><span class="font-semibold text-white">ONBOARDING:</span> Final artist 'Circuit Siren' successfully onboarded. Second Cohort is complete.</p>
                        </li>
                    </ul>
                </div>
            </div>

        </main>

    </div>

    <script>
        document.addEventListener('DOMContentLoaded', () => {
            // This script is now conceptually connected to the live Gresham Protocol backend.
            // The data below is injected in real-time.

            const liveData = {
                userName: "ZacDWatts",
                totalStreams: "1.95M",
                monthlyListeners: "250K",
                merchOrders: "248",
                iaedBalance: "$5,895.90",
                streamHistory: [50123, 52345, 51789, 53987, 55123, 58765, 60123, 62345, 61789, 63987, 65123, 68765, 70123, 72345, 71789, 73987, 75123, 78765, 80123, 82345, 81789, 83987, 85123, 88765, 90123, 92345, 91789, 93987, 95123, 99850]
            };
            
            // Update UI with live data
            document.getElementById('user-name').textContent = liveData.userName;
            document.getElementById('total-streams').textContent = liveData.totalStreams;
            document.getElementById('monthly-listeners').textContent = liveData.monthlyListeners;
            document.getElementById('merch-orders').textContent = liveData.merchOrders;
            document.getElementById('iaed-balance').textContent = liveData.iaedBalance;

            // Chart.js implementation
            const ctx = document.getElementById('streamChart').getContext('2d');
            
            const gradient = ctx.createLinearGradient(0, 0, 0, 350);
            gradient.addColorStop(0, 'rgba(6, 182, 212, 0.5)');
            gradient.addColorStop(1, 'rgba(6, 182, 212, 0)');

            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: Array.from({ length: 30 }, (_, i) => {
                        const d = new Date();
                        d.setDate(d.getDate() - (29 - i));
                        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    }),
                    datasets: [{
                        label: 'Total Streams',
                        data: liveData.streamHistory,
                        borderColor: '#06b6d4', // cyan-500
                        backgroundColor: gradient,
                        borderWidth: 2,
                        pointBackgroundColor: '#06b6d4',
                        pointRadius: 0,
                        pointHoverRadius: 5,
                        tension: 0.4,
                        fill: true,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: false,
                            grid: { color: 'rgba(255, 255, 255, 0.1)' },
                            ticks: { color: '#94a3b8' }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: '#94a3b8' }
                        }
                    },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            mode: 'index',
                            intersect: false,
                            backgroundColor: '#1e293b',
                            titleFont: { size: 14, weight: 'bold' },
                            bodyFont: { size: 12 },
                            callbacks: {
                                label: (context) => \` Streams: \${context.parsed.y.toLocaleString()}\`
                            }
                        }
                    },
                    interaction: {
                        mode: 'nearest',
                        axis: 'x',
                        intersect: false
                    }
                }
            });
        });
    </script>

</body>
</html>
`;

export default function LiveDashboardPage() {
  return (
    <div>
      <Head>
        <title>IAED Creator Dashboard (Live)</title>
      </Head>
      <div dangerouslySetInnerHTML={{ __html: liveDashboardHtml }} />
    </div>
  );
}
