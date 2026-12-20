import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import { formatDateIndo, loadImageAsDataUrl } from '@/features/admin';
import type { ApplicantProfileData } from '../components/applicant-identity-card';
import type { Application } from '@/types/models';

export async function generateDraftLetterPdfUrl(
    application: Application,
    applicantProfile?: ApplicantProfileData | null,
): Promise<string> {
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const centerX = pageWidth / 2;

    const [polriLogo, poldaLogo, qrDataUrl] = await Promise.all([
        loadImageAsDataUrl('/logo-polri.svg', 220, 220),
        loadImageAsDataUrl('/logo-polda-lampung.png', 180, 240),
        QRCode.toDataURL(application.registration_number, {
            width: 180,
            margin: 1,
        }),
    ]);

    if (polriLogo) {
        doc.addImage(polriLogo, 'PNG', 16, 11, 20, 20);
    }
    if (poldaLogo) {
        doc.addImage(poldaLogo, 'PNG', pageWidth - 16 - 15.5, 10.5, 15.5, 21);
    }

    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA', centerX, 14, {
        align: 'center',
    });
    doc.text('DAERAH LAMPUNG', centerX, 19, { align: 'center' });
    doc.setFontSize(11.5);
    doc.text('RESOR TULANG BAWANG BARAT', centerX, 24.5, {
        align: 'center',
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(51, 65, 85);
    doc.text(
        'Jalan Tirta Kencana, Panaragan Jaya, Kec. Tulang Bawang Tengah, Kab. Tulang Bawang Barat, Lampung 34693',
        centerX,
        29,
        { align: 'center' },
    );

    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.8);
    doc.line(15, 33, pageWidth - 15, 33);
    doc.setLineWidth(0.25);
    doc.line(15, 34.2, pageWidth - 15, 34.2);

    doc.setFillColor(254, 243, 199);
    doc.roundedRect(15, 38, pageWidth - 30, 8, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(146, 64, 14);
    doc.text(
        'DRAFT PREVIEW DOKUMEN — BUKAN DOKUMEN RESMI (DOKUMEN ASLI DIAMBIL DI LOKET)',
        centerX,
        43.3,
        { align: 'center' },
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(17, 24, 39);
    doc.text(
        (application.service?.name || 'SURAT KETERANGAN').toUpperCase(),
        centerX,
        54,
        { align: 'center' },
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(
        `Nomor Registrasi: ${application.registration_number}`,
        centerX,
        60,
        {
            align: 'center',
        },
    );

    const identityRows = [
        [
            'Nama Lengkap',
            applicantProfile?.full_name || application.user?.name || '-',
        ],
        ['NIK', applicantProfile?.nik || '-'],
        [
            'Tempat, Tanggal Lahir',
            [
                applicantProfile?.birth_place,
                applicantProfile?.birth_date
                    ? formatDateIndo(applicantProfile.birth_date)
                    : null,
            ]
                .filter(Boolean)
                .join(', ') || '-',
        ],
        ['Nomor HP', applicantProfile?.phone || '-'],
        ['Alamat', applicantProfile?.address || '-'],
    ];

    autoTable(doc, {
        startY: 66,
        head: [['Data Identitas Pemohon', 'Keterangan']],
        body: identityRows,
        theme: 'grid',
        headStyles: { fillColor: [30, 58, 138], textColor: 255, fontSize: 8.5 },
        styles: { fontSize: 8.5, cellPadding: 2.5 },
        columnStyles: { 0: { cellWidth: 55, fontStyle: 'bold' } },
        margin: { left: 15, right: 15 },
    });

    const formEntries = Object.entries(application.form_data ?? {});
    const afterIdentityY =
        ((doc as unknown as { lastAutoTable?: { finalY?: number } })
            .lastAutoTable?.finalY ?? 115) + 6;

    if (formEntries.length > 0) {
        const fieldMap = new Map(
            (application.service?.form_fields ?? []).map((f) => [
                f.field_key,
                f.label,
            ]),
        );

        autoTable(doc, {
            startY: afterIdentityY,
            head: [['Keterangan Permohonan', 'Isian']],
            body: formEntries.map(([key, value]) => [
                fieldMap.get(key) ?? key.replace(/_/g, ' '),
                value === null || value === undefined
                    ? '-'
                    : typeof value === 'string' ||
                        typeof value === 'number' ||
                        typeof value === 'boolean'
                      ? String(value)
                      : JSON.stringify(value),
            ]),
            theme: 'grid',
            headStyles: {
                fillColor: [30, 58, 138],
                textColor: 255,
                fontSize: 8.5,
            },
            styles: { fontSize: 8.5, cellPadding: 2.5 },
            columnStyles: { 0: { cellWidth: 55, fontStyle: 'bold' } },
            margin: { left: 15, right: 15 },
        });
    }

    const finalY =
        ((doc as unknown as { lastAutoTable?: { finalY?: number } })
            .lastAutoTable?.finalY ?? 170) + 12;

    if (qrDataUrl) {
        doc.addImage(qrDataUrl, 'PNG', 16, finalY, 24, 24);
        doc.setFontSize(7.5);
        doc.setTextColor(71, 85, 105);
        doc.text('Kode Verifikasi Berkas', 16, finalY + 28);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(31, 41, 55);
    doc.text(
        `Tulang Bawang Barat, ${formatDateIndo(new Date().toISOString())}`,
        pageWidth - 85,
        finalY + 2,
    );
    doc.text(
        'KEPALA KEPOLISIAN RESOR TULANG BAWANG BARAT',
        pageWidth - 85,
        finalY + 7,
    );
    doc.setFont('helvetica', 'bold');
    doc.text('[DRAFT / PRA-CETAK]', pageWidth - 85, finalY + 23);

    const blob = doc.output('blob');
    return URL.createObjectURL(blob);
}
