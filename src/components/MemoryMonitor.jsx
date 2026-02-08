import React from 'react';
import { MemoryStick } from 'lucide-react';

function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function MemoryMonitor({ data, loading }) {
    if (loading || !data) {
        return (
            <>
                <div className="card-header">
                    <div className="card-icon purple">
                        <MemoryStick size={20} />
                    </div>
                    <span className="card-title">Memory</span>
                </div>
                <div className="loading-skeleton" style={{ height: 160, borderRadius: 80 }} />
            </>
        );
    }

    const usedPercent = parseFloat(data.usedPercent);
    const strokeDashoffset = 440 - (440 * usedPercent) / 100;

    return (
        <>
            <div className="card-header">
                <div className="card-icon purple">
                    <MemoryStick size={20} />
                </div>
                <span className="card-title">Memory</span>
            </div>

            <div className="circular-progress">
                <svg viewBox="0 0 160 160">
                    <circle className="bg" cx="80" cy="80" r="70" />
                    <circle
                        className="progress purple"
                        cx="80"
                        cy="80"
                        r="70"
                        style={{ strokeDashoffset }}
                    />
                </svg>
                <div className="value">
                    <div className="number">{usedPercent}%</div>
                    <div className="unit">Used</div>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-item">
                    <div className="stat-value">{formatBytes(data.used)}</div>
                    <div className="stat-label">Used</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value">{formatBytes(data.free)}</div>
                    <div className="stat-label">Free</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value">{formatBytes(data.wired)}</div>
                    <div className="stat-label">Wired</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value">{formatBytes(data.compressed)}</div>
                    <div className="stat-label">Compressed</div>
                </div>
            </div>
        </>
    );
}

export default MemoryMonitor;
