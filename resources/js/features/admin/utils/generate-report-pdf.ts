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

export function generateReportPdf({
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

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(17, 24, 39);
    doc.text('SIPESAT', 15, 18);
    doc.setFontSize(11);
    doc.text('LAPORAN PERMOHONAN SURAT', 15, 24);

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
            periodText += ` | Layanan: ${svc.name}`;
        }
    }

    if (status && status !== 'all') {
        periodText += ` | Status: ${STATUS_LABELS[status as ApplicationStatus] ?? status}`;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(75, 85, 99);
    doc.text(periodText, 15, 29);

    doc.setLineWidth(0.5);
    doc.setDrawColor(17, 24, 39);
    doc.line(15, 33, pageWidth - 15, 33);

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
        startY: 37,
        head: headers,
        body: rows,
        theme: 'striped',
        headStyles: {
            fillColor: [37, 99, 235],
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            fontSize: 8.5,
        },
        styles: {
            fontSize: 8,
            cellPadding: 2,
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

    let finalY = (doc as any).lastAutoTable.finalY + 15;

    if (finalY + 35 > pageHeight) {
        doc.addPage();
        finalY = 20;
    }

    const dateStr = `Tulang Bawang Barat, ${new Date().toLocaleDateString(
        'id-ID',
        {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        },
    )}`;

    const startX = pageWidth - 90;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(31, 41, 55);
    doc.text(dateStr, startX, finalY);
    doc.text(`${roleTitle},`, startX, finalY + 5);

    doc.setFont('helvetica', 'bold');
    doc.text(signerName || roleTitle, startX, finalY + 22);

    const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    doc.save(`laporan-aplikasi-${timestamp}.pdf`);
}
