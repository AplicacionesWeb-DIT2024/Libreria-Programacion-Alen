export const TIENDA = {
	nombre: 'ByteBooks',
	direccion: {
		calle: '25 de Mayo 250',
		ciudad: 'Trelew, Chubut',
		referencia: 'Frente a la Plaza Independencia',
		mapa: 'Plaza Independencia, Trelew, Chubut',
	},
	email: 'contacto@bytebooks.com.ar',
	telefono: {
		visible: '+54 9 280 427-3234',
		enlace: '+5492804273234', 
	},
	whatsapp: '5492804273234', 
	horarios: [
		['Lunes a viernes', '9 a 13 h y 16 a 20 h'],
		['Sábados', '10 a 13 h'],
	],
};

const lugar = encodeURIComponent(TIENDA.direccion.mapa);
export const URL_MAPA = `https://maps.google.com/maps?q=${lugar}&z=16&output=embed`;
export const URL_COMO_LLEGAR = `https://www.google.com/maps/dir/?api=1&destination=${lugar}`;
export const URL_WHATSAPP = `https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent('Hola, tengo una consulta sobre ByteBooks.')}`;
