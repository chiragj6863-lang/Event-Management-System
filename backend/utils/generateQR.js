import QRCode from 'qrcode';

export const generateQR = async (text) => {
  try {
    const dataUrl = await QRCode.toDataURL(text, {
      color: {
        dark: '#1e293b',
        light: '#ffffff'
      },
      width: 300,
      margin: 2
    });
    return dataUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR Code ticket');
  }
};
