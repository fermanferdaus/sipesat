import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDateIndo, loadImageAsDataUrl } from './generate-report-pdf';

export type PaymentReportExportItem = {
    id: number;
    external_id: string;
    registration_number: string;
    applicant_name: string;
    service_name: string;
    payment_method: string;
    payment_channel: string;
    amount: number;
    status: string;
    paid_at?: string | null;
    created_at?: string | null;
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
    paid: 'Lunas',
    pending: 'Menunggu Pembayaran',
    expired: 'Kedaluwarsa',
    failed: 'Gagal',
};

const METHOD_LABELS: Record<string, string> = {
    QRIS: 'QRIS',
    VIRTUAL_ACCOUNT: 'Virtual Account',
    EWALLET: 'E-Wallet',
    OVER_THE_COUNTER: 'Gerai Retail',
};

type GeneratePaymentReportPdfParams = {
    payments: PaymentReportExportItem[];
    from?: string;
    to?: string;
    roleTitle: string;
    signerName: string;
};

export async function generatePaymentReportPdf({
    payments,
    from,
    to,
    roleTitle,
    signerName,
}: GeneratePaymentReportPdfParams): Promise<void> {
    const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginLeft = 15;
    const marginRight = pageWidth - 15;
    const centerX = pageWidth / 2;

    const [polriLogo, poldaLogo] = await Promise.all([
        loadImageAsDataUrl('/logo-polri.svg', 220, 220),
        loadImageAsDataUrl('/logo-polda-lampung.png', 180, 240),
    ]);

    if (polriLogo) {
        doc.addImage(polriLogo, 'PNG', 18, 10, 21, 21);
    }
    if (poldaLogo) {
        doc.addImage(poldaLogo, 'PNG', pageWidth - 18 - 16.5, 9.5, 16.5, 22);
    }

    doc.setTextColor(0, 0, 0);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA', centerX, 13, {
        align: 'center',
    });

    doc.setFontSize(11);
    doc.text('DAERAH LAMPUNG', centerX, 18, {
        align: 'center',
    });

    doc.setFontSize(12);
    doc.text('RESOR TULANG BAWANG BARAT', centerX, 23.5, {
        align: 'center',
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text(
        'Jalan Tirta Kencana, Panaragan Jaya, Kec. Tulang Bawang Tengah, Kab. Tulang Bawang Barat, Lampung 34693',
        centerX,
        28,
        { align: 'center' },
    );

    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
        'Sentra Pelayanan Kepolisian Terpadu (SPKT) & Pelayanan Surat Terpadu',
        centerX,
        31.8,
        { align: 'center' },
    );

    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.8);
    doc.line(marginLeft, 35, marginRight, 35);
    doc.setLineWidth(0.25);
    doc.line(marginLeft, 36.2, marginRight, 36.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(17, 24, 39);
    doc.text('LAPORAN REKAPITULASI PEMBAYARAN LAYANAN', centerX, 43, {
        align: 'center',
    });

    let periodText = 'Semua Periode';
    if (from && to) {
        periodText = `Periode: ${formatDateIndo(from)} s.d. ${formatDateIndo(to)}`;
    } else if (from) {
        periodText = `Periode: Mulai ${formatDateIndo(from)}`;
    } else if (to) {
        periodText = `Periode: Sampai ${formatDateIndo(to)}`;
    }

    const reportablePayments = payments.filter((p) => p.status !== 'expired');
    const reportablePaidPayments = reportablePayments.filter(
        (p) => p.status === 'paid',
    );
    const reportablePaidCount = reportablePaidPayments.length;
    const reportableRevenue = reportablePaidPayments.reduce(
        (sum, p) => sum + p.amount,
        0,
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(75, 85, 99);
    doc.text(periodText, centerX, 48, { align: 'center' });

    const headers = [
        [
            { content: 'No', styles: { halign: 'center' as const } },
            'ID Referensi',
            'No. Registrasi',
            'Tanggal',
            { content: 'Waktu', styles: { halign: 'center' as const } },
            'Pemohon',
            'Layanan',
            'Metode / Kanal',
            { content: 'Nominal', styles: { halign: 'right' as const } },
            'Status',
        ],
    ];

    const rows: (
        | string
        | number
        | { content: string | number; colSpan?: number; styles?: object }
    )[][] = reportablePayments.map((p, index) => {
        const timestamp = p.paid_at || p.created_at || '';
        const dt = new Date(timestamp);
        const dStr =
            timestamp && !isNaN(dt.getTime())
                ? dt.toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                  })
                : '-';
        const tStr =
            timestamp && !isNaN(dt.getTime())
                ? dt
                      .toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                      })
                      .replace(':', '.')
                : '-';

        const methodText =
            [
                METHOD_LABELS[p.payment_method] ?? p.payment_method,
                p.payment_channel,
            ]
                .filter((v) => v && v !== '-')
                .join(' / ') || '-';

        return [
            index + 1,
            p.external_id,
            p.registration_number,
            dStr,
            tStr,
            p.applicant_name,
            p.service_name,
            methodText,
            {
                content: `Rp ${p.amount.toLocaleString('id-ID')}`,
                styles: { halign: 'right' as const },
            },
            PAYMENT_STATUS_LABELS[p.status] ?? p.status,
        ];
    });

    rows.push([
        {
            content: `Total Transaksi (${reportablePaidCount} Lunas dari ${reportablePayments.length} Transaksi)`,
            colSpan: 8,
            styles: { halign: 'right' as const, fontStyle: 'bold' },
        },
        {
            content: `Rp ${reportableRevenue.toLocaleString('id-ID')}`,
            styles: { halign: 'right' as const, fontStyle: 'bold' },
        },
        {
            content: 'Lunas',
            styles: { fontStyle: 'bold' },
        },
    ]);

    autoTable(doc, {
        startY: 52,
        head: headers,
        body: rows,
        theme: 'striped',
        headStyles: {
            fillColor: [30, 58, 138],
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            fontSize: 8,
        },
        styles: {
            fontSize: 7.5,
            cellPadding: 2,
            overflow: 'linebreak',
        },
        columnStyles: {
            0: { halign: 'center', cellWidth: 10 },
            1: { cellWidth: 36 },
            2: { cellWidth: 30 },
            3: { cellWidth: 28 },
            4: { halign: 'center', cellWidth: 14 },
            5: { cellWidth: 32 },
            6: { cellWidth: 46 },
            7: { cellWidth: 28 },
            8: { halign: 'right', cellWidth: 23 },
            9: { cellWidth: 20 },
        },
    });

    let finalY =
        ((doc as unknown as { lastAutoTable?: { finalY?: number } })
            .lastAutoTable?.finalY ?? 140) + 14;

    if (finalY + 38 > pageHeight) {
        doc.addPage();
        finalY = 22;
    }

    const dateStr = `Tulang Bawang Barat, ${new Date().toLocaleDateString(
        'id-ID',
        {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        },
    )}`;

    const startX = pageWidth - 95;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(31, 41, 55);
    doc.text(dateStr, startX, finalY);
    doc.text(
        'a.n. KEPALA KEPOLISIAN RESOR TULANG BAWANG BARAT',
        startX,
        finalY + 4.5,
    );
    doc.text(
        roleTitle.toUpperCase() === 'ADMIN'
            ? 'ADMINISTRATOR PELAYANAN,'
            : 'PETUGAS PELAYANAN LOKET,',
        startX,
        finalY + 9,
    );

    doc.setFont('helvetica', 'bold');
    doc.text(signerName || roleTitle, startX, finalY + 28);
    doc.setLineWidth(0.3);
    doc.line(startX, finalY + 29, startX + 65, finalY + 29);

    const fileTimestamp = new Date()
        .toISOString()
        .slice(0, 10)
        .replace(/-/g, '');
    doc.save(`laporan-pembayaran-polres-${fileTimestamp}.pdf`);
}
