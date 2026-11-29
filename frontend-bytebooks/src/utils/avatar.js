export const fotoAvatar = (url, tam = 96) =>
	url?.includes('/upload/') ? url.replace('/upload/', `/upload/w_${tam},h_${tam},c_fill,g_face,f_auto,q_auto/`) : url;

export const inicialesDe = (...partes) =>
	partes
		.join(' ')
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((p) => p[0].toUpperCase())
		.join('');