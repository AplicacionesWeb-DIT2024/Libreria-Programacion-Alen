export const borrarCachePrivada = async () => {
	try {
		if ('caches' in window) await caches.delete('bytebooks-privado');
	} catch {
	}
};