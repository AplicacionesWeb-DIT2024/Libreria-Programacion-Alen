export const urlCloudinary = (url, ancho) =>
	url?.includes('/upload/') ? url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${ancho}/`) : url;

export const srcSetCloudinary = (url, anchos = [240, 360, 480, 720]) =>
	url?.includes('/upload/') ? anchos.map((a) => `${urlCloudinary(url, a)} ${a}w`).join(', ') : undefined;