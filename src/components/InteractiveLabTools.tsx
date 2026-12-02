import { useState } from 'react';
import { HardDrive, Network } from 'lucide-react';

export function CctvStorageCalculator() {
  const [cameras, setCameras] = useState(8);
  const [bitrateKbps, setBitrateKbps] = useState(2048); // 4MP H.265 default
  const [days, setDays] = useState(30);

  const totalMbps = ((cameras * bitrateKbps) / 1000).toFixed(1);
  const dailyGb = (cameras * bitrateKbps * 86400) / (8 * 1024 * 1024);
  const totalTb = (dailyGb * days) / 1024;
  const recommendedHddTb = Math.ceil(totalTb * 1.15); // 15% overhead margin
  const poeBudgetWatts = Math.ceil(cameras * 8.5 * 1.2); // 8.5W peak IR + 20% headroom

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <HardDrive className="w-5 h-5 text-blue-700 shrink-0" />
          <h4 className="font-display text-base font-semibold text-slate-900">
            Interactive NVR Storage &amp; PoE Budget Workbench
          </h4>
        </div>
        <span className="text-xs font-medium text-slate-600 tabular-nums">
          Live Calculation
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-2">
            <label htmlFor="cctv-cam-count">Camera Count</label>
            <span className="font-mono tabular-nums text-slate-900">{cameras} Cameras</span>
          </div>
          <input
            id="cctv-cam-count"
            type="range"
            min={1}
            max={32}
            value={cameras}
            onChange={(e) => setCameras(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-2">
            <label htmlFor="cctv-bitrate">Stream Profile (H.265)</label>
            <span className="font-mono tabular-nums text-slate-900">{bitrateKbps} kbps</span>
          </div>
          <select
            id="cctv-bitrate"
            value={bitrateKbps}
            onChange={(e) => setBitrateKbps(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
          >
            <option value={1024}>2MP Full HD (1024 kbps)</option>
            <option value={2048}>4MP QHD (2048 kbps)</option>
            <option value={4096}>8MP 4K UHD (4096 kbps)</option>
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-2">
            <label htmlFor="cctv-days">Retention Period</label>
            <span className="font-mono tabular-nums text-slate-900">{days} Days</span>
          </div>
          <input
            id="cctv-days"
            type="range"
            min={7}
            max={90}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-200">
        <div>
          <p className="text-xs text-slate-500">NVR Uplink Load</p>
          <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
            {totalMbps} Mbps
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Raw Retention</p>
          <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
            {totalTb.toFixed(2)} TB
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Recommended HDD</p>
          <p className="font-mono text-lg font-semibold text-blue-700 tabular-nums mt-0.5">
            {recommendedHddTb} TB
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Min PoE Budget</p>
          <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
            {poeBudgetWatts} W
          </p>
        </div>
      </div>
    </div>
  );
}

const SUBNET_TABLE: Record<number, { mask: string; total: number; usable: number; example: string }> = {
  24: { mask: '255.255.255.0', total: 256, usable: 254, example: '192.168.10.1 – 192.168.10.254' },
  25: { mask: '255.255.255.128', total: 128, usable: 126, example: '192.168.10.1 – 192.168.10.126' },
  26: { mask: '255.255.255.192', total: 64, usable: 62, example: '192.168.10.1 – 192.168.10.62' },
  27: { mask: '255.255.255.224', total: 32, usable: 30, example: '192.168.10.1 – 192.168.10.30' },
  28: { mask: '255.255.255.240', total: 16, usable: 14, example: '192.168.10.1 – 192.168.10.14' },
  29: { mask: '255.255.255.248', total: 8, usable: 6, example: '192.168.10.1 – 192.168.10.6' },
  30: { mask: '255.255.255.252', total: 4, usable: 2, example: '192.168.10.1 – 192.168.10.2' },
};

export function DitSubnetCalculator() {
  const [cidr, setCidr] = useState(26);
  const spec = SUBNET_TABLE[cidr];

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Network className="w-5 h-5 text-blue-700 shrink-0" />
          <h4 className="font-display text-base font-semibold text-slate-900">
            Interactive IPv4 CIDR Subnet Workbench
          </h4>
        </div>
        <span className="font-mono text-xs font-medium text-blue-700 tabular-nums">
          192.168.10.0/{cidr}
        </span>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-2">
          <label htmlFor="dit-cidr-slider">Select CIDR Prefix Length</label>
          <span className="font-mono tabular-nums text-slate-900">/{cidr}</span>
        </div>
        <input
          id="dit-cidr-slider"
          type="range"
          min={24}
          max={30}
          value={cidr}
          onChange={(e) => setCidr(Number(e.target.value))}
          className="w-full accent-blue-700"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-200">
        <div>
          <p className="text-xs text-slate-500">Subnet Mask</p>
          <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums mt-1">
            {spec.mask}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Block Size</p>
          <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums mt-1">
            {spec.total} IPs
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Usable Hosts</p>
          <p className="font-mono text-sm font-semibold text-blue-700 tabular-nums mt-1">
            {spec.usable} Hosts
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">First Subnet Range</p>
          <p className="font-mono text-xs font-medium text-slate-800 tabular-nums mt-1">
            {spec.example}
          </p>
        </div>
      </div>
    </div>
  );
}
