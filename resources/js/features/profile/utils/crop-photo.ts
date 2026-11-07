export async function cropPhoto(
    file: File,
    zoom: number,
    offset: { x: number; y: number },
    rotation: number,
    previewSize: number,
): Promise<File> {
    const image = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d');

    if (!context) {
        image.close();
        throw new Error('Pratinjau foto gagal diproses.');
    }

    const scale = canvas.width / previewSize;
    const drawWidth = canvas.width * zoom;
    const drawHeight = drawWidth * (image.height / image.width);

    context.fillStyle = '#020617';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.translate(
        canvas.width / 2 + offset.x * scale,
        canvas.height / 2 + offset.y * scale,
    );
    context.rotate((rotation * Math.PI) / 180);
    context.drawImage(
        image,
        -drawWidth / 2,
        -drawHeight / 2,
        drawWidth,
        drawHeight,
    );
    image.close();

    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
            (result) =>
                result
                    ? resolve(result)
                    : reject(new Error('Foto gagal diproses.')),
            file.type,
            0.92,
        );
    });

    return new File([blob], file.name, { type: blob.type });
}
