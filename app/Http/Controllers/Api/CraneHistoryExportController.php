<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CraneHistory;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CraneHistoryExportController extends Controller
{
    public function export(CraneHistory $history): StreamedResponse
    {
        $fileName = sprintf(
            'crane_%d_history_%s.csv',
            $history->crane_id,
            $history->recorded_at->format('Ymd_His')
        );

        return response()->streamDownload(function () use ($history) {
            $handle = fopen('php://output', 'w');

            // ✅ CSV Header
            fputcsv($handle, ['Parameter', 'Value']);

            // ✅ Metadata
            fputcsv($handle, ['Crane ID', $history->crane_id]);
            fputcsv($handle, ['Recorded At', $history->recorded_at->toDateTimeString()]);
            fputcsv($handle, []); // empty line

            // ✅ Live data fields
            foreach ($history->data as $key => $value) {
                fputcsv($handle, [
                    $key,
                    is_array($value) ? json_encode($value) : $value,
                ]);
            }

            fclose($handle);
        }, $fileName, [
            'Content-Type' => 'text/csv',
        ]);
    }
}
