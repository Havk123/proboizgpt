
export const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          // result is "data:mime/type;base64,..."
          // We need to remove the prefix
          resolve(reader.result.split(',')[1]);
        } else {
          reject(new Error('Failed to read file as Base64 string.'));
        }
      };
      reader.onerror = (error) => reject(error);
    });
  };

export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
          if (typeof reader.result === 'string') {
              // result is "data:mime/type;base64,..."
              // We need to remove the prefix
              resolve(reader.result.split(',')[1]);
          } else {
              reject(new Error('Failed to read blob as Base64 string.'));
          }
      };
      reader.onerror = (error) => reject(error);
  });
};
