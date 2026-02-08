import React from 'react';
import { Monitor } from 'lucide-react';

function SystemInfo({ data, loading }) {
    if (loading || !data) {
        return (
            <>
                <div className="card-header">
                    <div className="card-icon purple">
                        <Monitor size={20} />
                    </div>
                    <span className="card-title">System Info</span>
                </div>
                <div className="loading-skeleton" style={{ height: 200 }} />
            </>
        );
    }

    return (
        <>
            <div className="card-header">
                <div className="card-icon purple">
                    <Monitor size={20} />
                </div>
                <span className="card-title">System Info</span>
            </div>

            <div className="system-info-grid">
                <div className="info-item">
                    <div className="info-label">Model</div>
                    <div className="info-value">{data.macModel}</div>
                </div>
                <div className="info-item">
                    <div className="info-label">macOS</div>
                    <div className="info-value">{data.macOSVersion}</div>
                </div>
                <div className="info-item">
                    <div className="info-label">Processor</div>
                    <div className="info-value">{data.cpuModel}</div>
                </div>
                <div className="info-item">
                    <div className="info-label">Memory</div>
                    <div className="info-value">{data.totalMemoryGB} GB</div>
                </div>
                <div className="info-item">
                    <div className="info-label">User</div>
                    <div className="info-value">{data.username}</div>
                </div>
                <div className="info-item">
                    <div className="info-label">Uptime</div>
                    <div className="info-value">{data.uptime}</div>
                </div>
            </div>
        </>
    );
}

export default SystemInfo;
