import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { STATUS_LABELS, type ApplicationStatus } from '@/types/models';

export type ReportApplicationItem = {
    id: number;
    registration_number: string;
    created_at: string;
    user: { name: string };
    service: { name: string };
    status: ApplicationStatus;
};

export function formatDateIndo(dateStr: string) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export function loadImageAsDataUrl(
    url: string,
    width?: number,
    height?: number,
): Promise<string | null> {
    return new Promise((resolve) => {
        const timer = setTimeout(() => resolve(null), 2500);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            clearTimeout(timer);
            try {
                const canvas = document.createElement('canvas');
                const w = width ?? img.naturalWidth ?? 200;
                const h = height ?? img.naturalHeight ?? 200;
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(null);
                    return;
                }
                ctx.drawImage(img, 0, 0, w, h);
                resolve(canvas.toDataURL('image/png'));
            } catch {
                resolve(null);
            }
        };
        img.onerror = () => {
            clearTimeout(timer);
            resolve(null);
        };
        img.src = url;
    });
}

type PrintParams = {
    applications: ReportApplicationItem[];
    dateFrom: string;
    dateTo: string;
    service: string;
    status: string;
    services: Array<{ id: number; code: string; name: string }>;
    roleTitle: string;
    signerName: string;
};

export async function generateReportPdf({
    applications,
    dateFrom,
    dateTo,
    service,
    status,
    services,
    roleTitle,
    signerName,
}: PrintParams) {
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
    doc.text('LAPORAN REKAPITULASI PERMOHONAN SURAT', centerX, 43, {
        align: 'center',
    });

    let periodText = 'Semua Periode';
    if (dateFrom && dateTo) {
        periodText = `Periode: ${formatDateIndo(dateFrom)} s.d. ${formatDateIndo(dateTo)}`;
    } else if (dateFrom) {
        periodText = `Periode: Mulai ${formatDateIndo(dateFrom)}`;
    } else if (dateTo) {
        periodText = `Periode: Sampai ${formatDateIndo(dateTo)}`;
    }

    if (service && service !== 'all') {
        const svc = services.find(
            (s) => String(s.id) === String(service) || s.code === service,
        );
        if (svc) {
            periodText += `   |   Layanan: ${svc.name}`;
        }
    }

    if (status && status !== 'all') {
        periodText += `   |   Status: ${STATUS_LABELS[status as ApplicationStatus] ?? status}`;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(75, 85, 99);
    doc.text(periodText, centerX, 48, { align: 'center' });

    const headers = [
        [
            { content: 'No', styles: { halign: 'center' as const } },
            'No. Registrasi',
            'Tanggal',
            { content: 'Waktu', styles: { halign: 'center' as const } },
            'Pemohon',
            'Layanan',
            'Status',
        ],
    ];

    const rows: (
        | string
        | number
        | { content: string | number; colSpan?: number; styles?: any }
    )[][] = applications.map((app, i) => {
        const created = new Date(app.created_at);
        const dStr = !isNaN(created.getTime())
            ? created.toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
              })
            : '-';
        const tStr = !isNaN(created.getTime())
            ? created
                  .toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                  })
                  .replace(':', '.')
            : '-';

        const statusLabel =
            STATUS_LABELS[app.status as ApplicationStatus] ?? app.status;

        return [
            i + 1,
            app.registration_number,
            dStr,
            tStr,
            app.user?.name ?? '-',
            app.service?.name ?? '-',
            statusLabel,
        ];
    });

    rows.push([
        {
            content: 'Total Pengajuan',
            colSpan: 6,
            styles: { halign: 'right' as const, fontStyle: 'bold' },
        },
        {
            content: `${applications.length}`,
            styles: { halign: 'center' as const, fontStyle: 'bold' },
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
            fontSize: 8.5,
        },
        styles: {
            fontSize: 8,
            cellPadding: 2.2,
            overflow: 'linebreak',
        },
        columnStyles: {
            0: { halign: 'center', cellWidth: 12 },
            1: { cellWidth: 40 },
            2: { cellWidth: 35 },
            3: { halign: 'center', cellWidth: 18 },
            4: { cellWidth: 45 },
            5: { cellWidth: 80 },
            6: { cellWidth: 37 },
        },
    });

    let finalY = (doc as any).lastAutoTable.finalY + 14;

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

    const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    doc.save(`laporan-rekapitulasi-polres-${timestamp}.pdf`);
}
