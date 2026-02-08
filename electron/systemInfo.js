const { exec } = require('child_process');
const os = require('os');
const util = require('util');

const execPromise = util.promisify(exec);

async function runCommand(command) {
    try {
        const { stdout } = await execPromise(command);
        return stdout.trim();
    } catch (error) {
        console.error(`Error running command: ${command}`, error);
        return '';
    }
}

async function getSystemInfo() {
    const [macModel, macOSVersion, serialNumber, uptime] = await Promise.all([
        runCommand("system_profiler SPHardwareDataType | grep 'Model Name' | awk -F': ' '{print $2}'"),
        runCommand("sw_vers -productVersion"),
        runCommand("system_profiler SPHardwareDataType | grep 'Serial Number' | awk -F': ' '{print $2}'"),
        runCommand("uptime | awk -F'up ' '{print $2}' | awk -F',' '{print $1, $2}'")
    ]);

    const cpuModel = os.cpus()[0]?.model || 'Unknown';
    const totalMemoryGB = (os.totalmem() / (1024 ** 3)).toFixed(1);
    const hostname = os.hostname();
    const username = os.userInfo().username;

    return {
        macModel: macModel || 'Mac',
        macOSVersion: macOSVersion || 'Unknown',
        serialNumber: serialNumber || 'N/A',
        uptime: uptime || 'N/A',
        cpuModel,
        totalMemoryGB,
        hostname,
        username
    };
}

async function getMemoryInfo() {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;

    // Get more detailed memory info from vm_stat
    const vmStat = await runCommand('vm_stat');
    const pageSize = 16384; // Default page size on modern macOS

    let wiredMem = 0;
    let activeMem = 0;
    let compressedMem = 0;

    const lines = vmStat.split('\n');
    for (const line of lines) {
        if (line.includes('Pages wired down')) {
            wiredMem = parseInt(line.match(/\d+/)?.[0] || 0) * pageSize;
        } else if (line.includes('Pages active')) {
            activeMem = parseInt(line.match(/\d+/)?.[0] || 0) * pageSize;
        } else if (line.includes('Pages occupied by compressor')) {
            compressedMem = parseInt(line.match(/\d+/)?.[0] || 0) * pageSize;
        }
    }

    // Get memory pressure
    const pressure = await runCommand("memory_pressure 2>/dev/null | grep 'System-wide memory free percentage' | awk '{print $NF}' | tr -d '%'");

    return {
        total: totalMem,
        used: usedMem,
        free: freeMem,
        wired: wiredMem,
        active: activeMem,
        compressed: compressedMem,
        usedPercent: ((usedMem / totalMem) * 100).toFixed(1),
        pressure: pressure ? parseInt(pressure) : null
    };
}

async function getStorageInfo() {
    const diskOutput = await runCommand("df -H / | tail -1");
    const parts = diskOutput.split(/\s+/);

    const totalStr = parts[1] || '0';
    const usedStr = parts[2] || '0';
    const availStr = parts[3] || '0';
    const capacityStr = parts[4] || '0%';

    // Parse sizes (they come with units like "500G")
    const parseSize = (str) => {
        const num = parseFloat(str);
        if (str.includes('T')) return num * 1000;
        if (str.includes('G')) return num;
        if (str.includes('M')) return num / 1000;
        return num;
    };

    const total = parseSize(totalStr);
    const used = parseSize(usedStr);
    const available = parseSize(availStr);
    const usedPercent = parseInt(capacityStr);

    // Get storage breakdown by category
    const categories = await getStorageCategories();

    return {
        total,
        used,
        available,
        usedPercent,
        categories
    };
}

async function getStorageCategories() {
    const home = os.homedir();

    // Run du commands in parallel for speed
    const [apps, documents, downloads, library, desktop] = await Promise.all([
        runCommand(`du -sh /Applications 2>/dev/null | awk '{print $1}'`),
        runCommand(`du -sh "${home}/Documents" 2>/dev/null | awk '{print $1}'`),
        runCommand(`du -sh "${home}/Downloads" 2>/dev/null | awk '{print $1}'`),
        runCommand(`du -sh "${home}/Library" 2>/dev/null | awk '{print $1}'`),
        runCommand(`du -sh "${home}/Desktop" 2>/dev/null | awk '{print $1}'`)
    ]);

    const parseSize = (str) => {
        if (!str) return 0;
        const num = parseFloat(str);
        if (str.includes('T')) return num * 1024;
        if (str.includes('G')) return num;
        if (str.includes('M')) return num / 1024;
        if (str.includes('K')) return num / (1024 * 1024);
        return num / (1024 * 1024 * 1024);
    };

    return [
        { name: 'Applications', size: parseSize(apps), color: '#8b5cf6' },
        { name: 'Documents', size: parseSize(documents), color: '#06b6d4' },
        { name: 'Downloads', size: parseSize(downloads), color: '#10b981' },
        { name: 'Library', size: parseSize(library), color: '#f59e0b' },
        { name: 'Desktop', size: parseSize(desktop), color: '#ec4899' }
    ];
}

async function getCpuInfo() {
    const cpus = os.cpus();
    const cpuCount = cpus.length;
    const cpuModel = cpus[0]?.model || 'Unknown';

    // Get current CPU usage
    const loadAvg = os.loadavg();
    const cpuUsage = (loadAvg[0] / cpuCount * 100).toFixed(1);

    // Get per-core usage
    const coreUsage = cpus.map((cpu, index) => {
        const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
        const idle = cpu.times.idle;
        const usage = ((total - idle) / total * 100).toFixed(1);
        return {
            core: index,
            usage: parseFloat(usage)
        };
    });

    // Get CPU temperature if available (requires sudo on some systems)
    let temperature = null;
    try {
        const tempOutput = await runCommand("sudo powermetrics --samplers smc -i1 -n1 2>/dev/null | grep 'CPU die temperature' | awk '{print $4}'");
        if (tempOutput) {
            temperature = parseFloat(tempOutput);
        }
    } catch (e) {
        // Temperature not available without sudo
    }

    return {
        model: cpuModel,
        cores: cpuCount,
        usage: parseFloat(cpuUsage),
        loadAverage: loadAvg,
        coreUsage,
        temperature
    };
}

async function getProcessList() {
    const output = await runCommand("ps -eo pid,pcpu,pmem,rss,comm | sort -k3 -rn | head -20");
    const lines = output.split('\n').slice(1); // Skip header

    const processes = lines.map(line => {
        const parts = line.trim().split(/\s+/);
        if (parts.length < 5) return null;

        const pid = parseInt(parts[0]);
        const cpu = parseFloat(parts[1]);
        const memPercent = parseFloat(parts[2]);
        const rss = parseInt(parts[3]) * 1024; // Convert KB to bytes
        const name = parts.slice(4).join(' ').split('/').pop(); // Get just the app name

        return {
            pid,
            name,
            cpu,
            memPercent,
            memory: rss
        };
    }).filter(Boolean);

    return processes;
}

module.exports = {
    getSystemInfo,
    getMemoryInfo,
    getStorageInfo,
    getCpuInfo,
    getProcessList
};
