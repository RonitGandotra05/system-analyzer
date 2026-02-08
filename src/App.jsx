import React, { useState, useEffect, useCallback } from 'react';
import Dashboard from './components/Dashboard';

function App() {
    const [systemData, setSystemData] = useState({
        system: null,
        memory: null,
        storage: null,
        cpu: null,
        processes: null
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchAllData = useCallback(async () => {
        try {
            // Check if running in Electron
            if (window.electronAPI) {
                const [system, memory, storage, cpu, processes] = await Promise.all([
                    window.electronAPI.getSystemInfo(),
                    window.electronAPI.getMemoryInfo(),
                    window.electronAPI.getStorageInfo(),
                    window.electronAPI.getCpuInfo(),
                    window.electronAPI.getProcessList()
                ]);

                setSystemData({ system, memory, storage, cpu, processes });
            } else {
                // Mock data for browser development
                setSystemData({
                    system: {
                        macModel: 'MacBook Pro',
                        macOSVersion: '14.2.1',
                        serialNumber: 'XXXX-XXXX',
                        uptime: '5 days, 3 hours',
                        cpuModel: 'Apple M2 Pro',
                        totalMemoryGB: '16.0',
                        hostname: 'MacBook-Pro',
                        username: 'user'
                    },
                    memory: {
                        total: 17179869184,
                        used: 10737418240,
                        free: 6442450944,
                        usedPercent: '62.5',
                        wired: 2147483648,
                        active: 5368709120,
                        compressed: 1073741824
                    },
                    storage: {
                        total: 500,
                        used: 320,
                        available: 180,
                        usedPercent: 64,
                        categories: [
                            { name: 'Applications', size: 45, color: '#8b5cf6' },
                            { name: 'Documents', size: 82, color: '#06b6d4' },
                            { name: 'Downloads', size: 28, color: '#10b981' },
                            { name: 'Library', size: 95, color: '#f59e0b' },
                            { name: 'Desktop', size: 12, color: '#ec4899' }
                        ]
                    },
                    cpu: {
                        model: 'Apple M2 Pro',
                        cores: 10,
                        usage: 23.5,
                        loadAverage: [2.35, 2.12, 1.98],
                        coreUsage: Array.from({ length: 10 }, (_, i) => ({
                            core: i,
                            usage: Math.random() * 60 + 10
                        }))
                    },
                    processes: [
                        { pid: 1234, name: 'Safari', cpu: 12.5, memPercent: 8.2, memory: 1400000000 },
                        { pid: 2345, name: 'Xcode', cpu: 8.3, memPercent: 15.1, memory: 2600000000 },
                        { pid: 3456, name: 'Slack', cpu: 2.1, memPercent: 4.5, memory: 780000000 },
                        { pid: 4567, name: 'VS Code', cpu: 5.7, memPercent: 6.8, memory: 1180000000 },
                        { pid: 5678, name: 'Terminal', cpu: 0.5, memPercent: 0.8, memory: 140000000 },
                        { pid: 6789, name: 'Finder', cpu: 1.2, memPercent: 1.5, memory: 260000000 },
                        { pid: 7890, name: 'Mail', cpu: 0.8, memPercent: 2.3, memory: 400000000 },
                        { pid: 8901, name: 'Music', cpu: 3.2, memPercent: 3.1, memory: 540000000 }
                    ]
                });
            }
        } catch (error) {
            console.error('Error fetching system data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchAllData();

        // Auto-refresh every 5 seconds
        const interval = setInterval(fetchAllData, 5000);
        return () => clearInterval(interval);
    }, [fetchAllData]);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchAllData();
    };

    return (
        <div className="app">
            {/* SVG Gradient Definitions */}
            <svg className="gradient-defs">
                <defs>
                    <linearGradient id="gradientPurple" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                    <linearGradient id="gradientCyan" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#06b6d4" />
                        <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                    <linearGradient id="gradientOrange" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#ef4444" />
                    </linearGradient>
                </defs>
            </svg>

            <div className="titlebar">
                <h1>System Analyzer</h1>
            </div>

            <main className="main-content">
                <Dashboard
                    data={systemData}
                    loading={loading}
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                />
            </main>
        </div>
    );
}

export default App;
