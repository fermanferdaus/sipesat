import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
    STATUS_LABELS,
    type Application,
    type ApplicationStatus,
} from '@/types/models';

export function generateApplicationReceiptPdf(
    application: Application,
    applicantName: string,
    profile?: {
        full_name: string;
        nik: string;
        phone?: string;
        address?: string;
    } | null,
) {
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
    });

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SIPESAT — POLRES TULANG BAWANG BARAT', 15, 18);

    doc.setFontSize(11);
    doc.text(
        application.status === 'ready_for_pickup'
            ? 'BUKTI PENGAMBILAN SURAT PELAYANAN'
            : 'BUKTI REGISTRASI PERMOHONAN SURAT',
        15,
        25,
    );

    doc.setLineWidth(0.5);
    doc.line(15, 29, 195, 29);

    const rows: [string, string][] = [
        ['Nomor Registrasi', application.registration_number],
        ['Jenis Layanan', application.service?.name || '-'],
        [
            'Status Permohonan',
            STATUS_LABELS[application.status as ApplicationStatus] ??
                application.status,
        ],
        ['Nama Pemohon', profile?.full_name || applicantName || 'Masyarakat'],
        ['NIK', profile?.nik || '-'],
        ['No. Telepon / WA', profile?.phone || '-'],
        [
            'Waktu Pengajuan',
            `${new Date(application.created_at).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            })} WIB`,
        ],
    ];

    if (application.form_data) {
        Object.entries(application.form_data).forEach(([key, val]) => {
            rows.push([
                key.replace(/_/g, ' ').toUpperCase(),
                String(val ?? '-'),
            ]);
        });
    }

    autoTable(doc, {
        startY: 35,
        margin: { left: 15, right: 15 },
        head: [['Keterangan', 'Detail Informasi']],
        body: rows,
        theme: 'grid',
        headStyles: {
            fillColor: [37, 99, 235],
            textColor: 255,
            fontStyle: 'bold',
            fontSize: 9.5,
        },
        styles: {
            fontSize: 9.5,
            cellPadding: 3.5,
        },
        columnStyles: {
            0: { cellWidth: 55, fontStyle: 'bold' },
            1: { cellWidth: 125 },
        },
    });

    const finalY =
        (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
            .finalY + 10;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(
        'Catatan Loket: Harap tunjukkan bukti registrasi ini beserta dokumen fisik asli saat hadir di Loket Pelayanan Polres.',
        15,
        finalY,
        { maxWidth: 180 },
    );

    doc.save(`bukti-${application.registration_number.toLowerCase()}.pdf`);
}
