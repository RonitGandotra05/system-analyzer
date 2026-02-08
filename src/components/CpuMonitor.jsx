import React from 'react';
import { Cpu } from 'lucide-react';

function CpuMonitor({ data, loading }) {
    if (loading || !data) {
        return (
            <>
                <div className="card-header">
                    <div className="card-icon orange">
                        <Cpu size={20} />
                    </div>
                    <span className="card-title">CPU</span>
                </div>
                <div className="loading-skeleton" style={{ height: 160, borderRadius: 80 }} />
            </>
        );
    }

    const usedPercent = Math.min(data.usage, 100);
    const strokeDashoffset = 440 - (440 * usedPercent) / 100;

    return (
        <>
            <div className="card-header">
                <div className="card-icon orange">
                    <Cpu size={20} />
                </div>
                <span className="card-title">CPU</span>
            </div>

            <div className="circular-progress">
                <svg viewBox="0 0 160 160">
                    <circle className="bg" cx="80" cy="80" r="70" />
                    <circle
                        className="progress orange"
                        cx="80"
                        cy="80"
                        r="70"
                        style={{ strokeDashoffset }}
                    />
                </svg>
                <div className="value">
                    <div className="number">{usedPercent.toFixed(1)}%</div>
                    <div className="unit">{data.cores} Cores</div>
                </div>
            </div>

            <div className="cpu-cores">
                {data.coreUsage.slice(0, 12).map((core) => (
                    <div className="core-item" key={core.core}>
                        <div className="core-label">C{core.core}</div>
                        <div className="core-bar">
                            <div
                                className="core-bar-fill"
                                style={{ height: `${Math.min(core.usage, 100)}%` }}
                            />
                        </div>
                        <div className="core-value">{core.usage.toFixed(0)}%</div>
                    </div>
                ))}
            </div>
        </>
    );
}

export default CpuMonitor;
