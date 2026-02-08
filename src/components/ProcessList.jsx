import React from 'react';
import { Activity } from 'lucide-react';

function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function ProcessList({ data, loading }) {
    if (loading || !data) {
        return (
            <>
                <div className="card-header">
                    <div className="card-icon green">
                        <Activity size={20} />
                    </div>
                    <span className="card-title">Running Processes</span>
                </div>
                <div className="loading-skeleton" style={{ height: 300 }} />
            </>
        );
    }

    return (
        <>
            <div className="card-header">
                <div className="card-icon green">
                    <Activity size={20} />
                </div>
                <span className="card-title">Running Processes</span>
            </div>

            <div className="process-list">
                <div className="process-item process-header">
                    <div className="process-name">Process</div>
                    <div className="process-cpu">CPU</div>
                    <div className="process-mem">Memory %</div>
                    <div className="process-memory">Memory</div>
                </div>

                {data.map((process, index) => (
                    <div className="process-item" key={process.pid || index}>
                        <div className="process-name" title={process.name}>
                            {process.name}
                        </div>
                        <div className="process-cpu">{process.cpu.toFixed(1)}%</div>
                        <div className="process-mem">{process.memPercent.toFixed(1)}%</div>
                        <div className="process-memory">{formatBytes(process.memory)}</div>
                    </div>
                ))}
            </div>
        </>
    );
}

export default ProcessList;
