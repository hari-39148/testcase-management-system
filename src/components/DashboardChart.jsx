import React from 'react';

const DashboardChart = ({ total, saved = 0, drafts = 0, passed, failed }) => {
    // Calculate percentages
    const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : 0;
    const failRate = total > 0 ? ((failed / total) * 100).toFixed(1) : 0;

    // Helper to render a circular progress chart
    const CircleChart = ({ label, count, percentage, color, gradient }) => (
        <div className="flex flex-col items-center gap-4">
            <div className="relative w-40 h-40">
                {/* Outer Ring (Background) */}
                <div className="absolute inset-0 rounded-full border-8 border-gray-800"></div>

                {/* Progress Ring */}
                <div
                    className="absolute inset-0 rounded-full transition-all duration-1000"
                    style={{
                        background: `conic-gradient(${color} ${percentage}%, transparent 0)`,
                        // We need a mask to turn the pie chart into a donut
                        mask: 'radial-gradient(closest-side, transparent 79%, black 80%)',
                        WebkitMask: 'radial-gradient(closest-side, transparent 79%, black 80%)'
                    }}
                ></div>

                {/* Inner Text Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-3xl font-bold ${gradient ? 'text-transparent bg-clip-text bg-gradient-to-r ' + gradient : 'text-white'}`}>
                        {count}
                    </span>
                    <span className="text-gray-400 text-xs">{percentage}%</span>
                </div>
            </div>
            <h3 className="text-gray-300 font-medium tracking-wider text-sm">{label}</h3>
        </div>
    );

    return (
        <div className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-8 w-full max-w-full mx-auto shadow-2xl overflow-x-auto">
            <h2 className="text-2xl font-bold text-white mb-10 text-center tracking-tight">
                Test Suite Analytics
            </h2>

            <div className="flex flex-nowrap items-center justify-center gap-8 min-w-max px-4">

                {/* Total - Full Circle */}
                <CircleChart
                    label="TOTAL"
                    count={total}
                    percentage={100}
                    color="#3b82f6"
                    gradient="from-blue-400 to-blue-600"
                />

                {/* Saved - Green/Cyan Segment */}
                <CircleChart
                    label="SAVED"
                    count={saved}
                    percentage={total > 0 ? ((saved / total) * 100).toFixed(1) : 0}
                    color="#00f3ff"
                    gradient="from-cyan-400 to-cyan-600"
                />

                {/* Drafts - Yellow Segment */}
                <CircleChart
                    label="DRAFTS"
                    count={drafts}
                    percentage={total > 0 ? ((drafts / total) * 100).toFixed(1) : 0}
                    color="#eab308"
                    gradient="from-yellow-400 to-yellow-600"
                />

                {/* Passed - Green Segment */}
                <CircleChart
                    label="PASSED"
                    count={passed}
                    percentage={passRate}
                    color="#22c55e"
                    gradient="from-green-400 to-green-600"
                />

                {/* Failed - Red Segment */}
                <CircleChart
                    label="FAILED"
                    count={failed}
                    percentage={failRate}
                    color="#ef4444"
                    gradient="from-red-400 to-red-600"
                />
            </div>
        </div>
    );
};

export default DashboardChart;
