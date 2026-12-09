import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import type { Application } from '@/types/models';

function loadImageAsDataUrl(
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

function formatDateTimeIndo(dateStr?: string | null): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const d = date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
    const t = date
        .toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
        })
        .replace(':', '.');
    return `${d}, Pukul ${t} WIB`;
}

export async function generateApplicationReceiptPdf(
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

    const centerX = 105;
    const isBrowser = typeof window !== 'undefined';
    const baseUrl =
        isBrowser && window.location.origin ? window.location.origin : '';
    const isStaffContext =
        isBrowser && window.location.pathname.startsWith('/petugas');
    const scanPath = isStaffContext
        ? `/petugas/pengajuan/scan/${encodeURIComponent(application.registration_number)}`
        : `/pengajuan/scan/${encodeURIComponent(application.registration_number)}`;
    const scanUrl = `${baseUrl}${scanPath}`;

    const [polriLogo, poldaLogo, qrCodeDataUrl] = await Promise.all([
        loadImageAsDataUrl('/logo-polri.svg', 200, 200),
        loadImageAsDataUrl('/logo-polda-lampung.png', 160, 210),
        QRCode.toDataURL(scanUrl, {
            margin: 1,
            width: 250,
            color: {
                dark: '#0f172a',
                light: '#ffffff',
            },
        }).catch(() => null),
    ]);

    if (polriLogo) {
        doc.addImage(polriLogo, 'PNG', 16, 8.5, 16, 16);
    }
    if (poldaLogo) {
        doc.addImage(poldaLogo, 'PNG', 181, 8, 13, 17);
    }

    doc.setTextColor(0, 0, 0);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA', centerX, 10.5, {
        align: 'center',
    });

    doc.setFontSize(9.5);
    doc.text('DAERAH LAMPUNG', centerX, 14.5, {
        align: 'center',
    });

    doc.setFontSize(10.5);
    doc.text('RESOR TULANG BAWANG BARAT', centerX, 19, {
        align: 'center',
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(30, 41, 59);
    doc.text(
        'Jalan Tirta Kencana, Panaragan Jaya, Kec. Tulang Bawang Tengah 34693',
        centerX,
        22.8,
        { align: 'center' },
    );

    doc.setFontSize(6.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
        'Sentra Pelayanan Kepolisian Terpadu (SPKT) & Pelayanan Surat Terpadu',
        centerX,
        26,
        { align: 'center' },
    );

    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.7);
    doc.line(15, 28.5, 195, 28.5);
    doc.setLineWidth(0.2);
    doc.line(15, 29.5, 195, 29.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(17, 24, 39);
    doc.text('TANDA BUKTI PENGAMBILAN DOKUMEN', 15, 35.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text(
        'Bukti resmi pengambilan surat pelayanan kepolisian di loket terpadu.',
        15,
        39.5,
    );

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(15, 42.5, 148, 14, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 58, 138);
    doc.text('NOMOR REGISTRASI:', 18, 47.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(application.registration_number, 54, 47.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
        'Pindai barcode atau kode QR di samping untuk mengakses informasi berkas.',
        18,
        52.5,
    );

    if (qrCodeDataUrl) {
        doc.addImage(qrCodeDataUrl, 'PNG', 169.5, 33.5, 23, 23);
    }

    const rows: [string, string][] = [
        ['Jenis Dokumen / Layanan', application.service?.name || '-'],
        [
            'Unit Kerja Pelaksana',
            application.service?.unit || 'Pelayanan Terpadu',
        ],
        [
            'Nama Lengkap Pemohon',
            profile?.full_name || applicantName || 'Masyarakat',
        ],
        ['NIK (No. KTP)', profile?.nik || '-'],
        ['Nomor Telepon / WA', profile?.phone || '-'],
        ['Alamat Domisili', profile?.address || '-'],
        ['Waktu Pengajuan', formatDateTimeIndo(application.created_at)],
        [
            'Estimasi Biaya / PNBP',
            application.service?.estimated_cost || 'Gratis',
        ],
    ];

    if (application.pickup_record) {
        if (application.pickup_record.picked_up_at) {
            rows.push([
                'Waktu Pengambilan',
                formatDateTimeIndo(application.pickup_record.picked_up_at),
            ]);
        }
        if (application.pickup_record.verification_note) {
            rows.push([
                'Catatan Petugas Loket',
                application.pickup_record.verification_note,
            ]);
        }
    }

    if (application.form_data) {
        Object.entries(application.form_data).forEach(([key, val]) => {
            const label =
                application.service?.form_fields?.find(
                    (f) => f.field_key === key,
                )?.label ?? key.replace(/_/g, ' ').toUpperCase();
            const displayVal =
                typeof val === 'string' ||
                typeof val === 'number' ||
                typeof val === 'boolean'
                    ? String(val)
                    : '-';
            rows.push([label, displayVal || '-']);
        });
    }

    autoTable(doc, {
        startY: 59,
        margin: { left: 15, right: 15 },
        head: [['Keterangan / Parameter', 'Rincian Informasi Berkas']],
        body: rows,
        theme: 'grid',
        headStyles: {
            fillColor: [30, 58, 138],
            textColor: 255,
            fontStyle: 'bold',
            fontSize: 8,
        },
        styles: {
            fontSize: 7.5,
            cellPadding: 1.8,
            lineColor: [226, 232, 240],
        },
        columnStyles: {
            0: {
                cellWidth: 55,
                fontStyle: 'bold',
                fillColor: [248, 250, 252],
                textColor: [30, 41, 59],
            },
            1: { cellWidth: 125, textColor: [15, 23, 42] },
        },
    });

    let currentY = (doc as any).lastAutoTable.finalY + 4;

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(15, currentY, 180, 12, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 58, 138);
    doc.text('PETUNJUK PENGAMBILAN DOKUMEN FISIK DI LOKET:', 18, currentY + 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(71, 85, 105);
    const instructionText =
        application.service?.pickup_instructions ||
        'Tunjukkan lembar tanda bukti ini beserta identitas asli (KTP) dan berkas persyaratan fisik kepada petugas di Loket Pelayanan Polres Tulang Bawang Barat pada hari dan jam kerja dinas.';
    doc.text(instructionText, 18, currentY + 7.5, { maxWidth: 174 });

    currentY += 30;

    const headerTitleY = currentY;
    const dateIndo = `Tulang Bawang Barat, ${new Date().toLocaleDateString(
        'id-ID',
        {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        },
    )}`;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(31, 41, 55);

    doc.text(dateIndo, 120, headerTitleY);
    doc.text(
        'a.n. KEPALA KEPOLISIAN RESOR TULANG BAWANG BARAT',
        120,
        headerTitleY + 4,
    );
    doc.text('Petugas Pelayanan Loket,', 120, headerTitleY + 8);

    doc.text('Penerima / Pemohon,', 22, headerTitleY + 8);

    const signY = headerTitleY + 30;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(17, 24, 39);
    doc.text(profile?.full_name || applicantName || 'Pemohon', 22, signY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(55, 65, 81);
    doc.text(
        '( ..................................................... )',
        120,
        signY,
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);

    doc.save(
        `bukti-pengambilan-${application.registration_number.toLowerCase()}.pdf`,
    );
}
