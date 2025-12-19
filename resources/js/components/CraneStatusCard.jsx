import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function CraneStatusCard({ intervalMs = 5000 }) {
  const [online, setOnline] = useState(false);

  useEffect(() => {
    let timer;

    const checkStatus = async () => {
      try {
        const res = await axios.get('/api/live-data');
        const payload = res.data;
        const data = payload?.data ?? payload ?? {};

        // Keys to check for voltage
        const voltageKeys = [
          'MH_Mains_voltage',
          'CT_Mains_voltage',
          'LT_Mains_voltage',
          'AH_Mains_voltage',
        ];

        // Determine if ANY voltage key is > 0
        const isOnline = voltageKeys.some((key) => {
          const value = parseFloat(data[key]);
          return !isNaN(value) && value > 0;
        });

        setOnline(isOnline);
      } catch (error) {
        // On error, treat as offline
        setOnline(false);
      } finally {
        timer = setTimeout(checkStatus, intervalMs);
      }
    };

    checkStatus();
    return () => clearTimeout(timer);
  }, [intervalMs]);

  return (
    <div className="rounded-2xl border bg-white p-4 shadow-md max-w-sm">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xl font-medium text-gray-500">Crane 1 Status</div>
          <div className="mt-1 flex items-center gap-2">
            <span
              className={`inline-flex h-3 w-3 rounded-full ${
                online ? 'bg-green-500' : 'bg-red-500'
              }`}
            ></span>
            <span
              className={`text-lg font-semibold ${
                online ? 'text-green-700' : 'text-red-700'
              }`}
            >
              {online ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 text-xs text-gray-500">
        Status set by checking <code> Mains_voltage</code>
      </div>
    </div>
  );
}
