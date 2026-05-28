<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Crane;
use App\Models\CraneHistory;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CraneHistoryRangeExportController extends Controller
{
    public function export(Request $request, Crane $crane): StreamedResponse
    {
        $from = $request->query('from');
        $to   = $request->query('to');

        if (!$from || !$to) {
            abort(422, 'From and To dates are required');
        }

        // 1. Get all records in date range (inclusive), sorted by time
        $records = CraneHistory::where('crane_id', $crane->id)
            ->whereBetween('recorded_at', [
                "{$from} 00:00:00",
                "{$to} 23:59:59",
            ])
            ->orderBy('recorded_at', 'asc')
            ->get();

        // 2. Collect all keys used in data[] across records
        $allKeys = $records
            ->flatMap(fn (CraneHistory $row) => array_keys($row->data ?? []))
            ->unique()
            ->values()
            ->all();

        // Optional: if you want a specific order (MH_, CT_, LT_, AH_), you can sort:
        usort($allKeys, function ($a, $b) {
            $groups = ['MH', 'CT', 'LT', 'AH'];
            $ga = substr($a, 0, 2);
            $gb = substr($b, 0, 2);
            $pa = array_search($ga, $groups) ?? 99;
            $pb = array_search($gb, $groups) ?? 99;

            if ($pa === $pb) {
                return strcmp($a, $b);
            }

            return $pa <=> $pb;
        });

        $fileName = sprintf(
            'crane_%d_history_%s_to_%s.csv',
            $crane->id,
            $from,
            $to
        );

        return response()->streamDownload(function () use ($records, $allKeys) {
            $handle = fopen('php://output', 'w');

            // 3. Header: "Recorded At" + one column for each parameter
            $header = array_merge(['Recorded At'], $allKeys);
            fputcsv($handle, $header);

            // 4. One row per record, all parameters horizontal
            foreach ($records as $row) {
                $data = $row->data ?? [];

                // Match your sample format: dd/mm/YYYY HH:MM
                $recordedAt = $row->recorded_at
                    ? $row->recorded_at->format('d/m/Y H:i')
                    : '';

                $csvRow = [$recordedAt];

                foreach ($allKeys as $key) {
                    $value = $data[$key] ?? null;
                    if (is_array($value)) {
                        $value = json_encode($value);
                    }
                    $csvRow[] = $value;
                }

                fputcsv($handle, $csvRow);
            }

            fclose($handle);
        }, $fileName, [
            'Content-Type' => 'text/csv',
        ]);
    }
}
