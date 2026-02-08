import React from 'react';
import { RefreshCw } from 'lucide-react';
import MemoryMonitor from './MemoryMonitor';
import StorageAnalyzer from './StorageAnalyzer';
import CpuMonitor from './CpuMonitor';
import ProcessList from './ProcessList';
import SystemInfo from './SystemInfo';

function Dashboard({ data, loading, refreshing, onRefresh }) {
    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h2>System Overview</h2>
                <button
                    className={`refresh-btn ${refreshing ? 'loading' : ''}`}
                    onClick={onRefresh}
                    disabled={refreshing}
                >
                    <RefreshCw size={16} />
                    {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            {/* Memory Card */}
            <div className="card span-4">
                <MemoryMonitor data={data.memory} loading={loading} />
            </div>

            {/* Storage Card */}
            <div className="card span-4">
                <StorageAnalyzer data={data.storage} loading={loading} />
            </div>

            {/* CPU Card */}
            <div className="card span-4">
                <CpuMonitor data={data.cpu} loading={loading} />
            </div>

            {/* System Info Card */}
            <div className="card span-4">
                <SystemInfo data={data.system} loading={loading} />
            </div>

            {/* Process List Card */}
            <div className="card span-8">
                <ProcessList data={data.processes} loading={loading} />
            </div>
        </div>
    );
}

export default Dashboard;
