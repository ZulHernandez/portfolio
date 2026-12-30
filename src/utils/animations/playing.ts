import { MathUtils } from "three";
import type { CreateAnimation } from ".";

// El gramófono de HUBBUB toca siempre: el disco y la manivela giran y la bocina late
// con la música. Es la única animación continua, así que va tranquila; cuando entra
// el mouse sube el volumen un momento.

const TURN = Math.PI * 2;
const RECORD_SPEED = 2.4; // radianes por segundo
const CRANK_SPEED = 1.8;
const BEATS_PER_SECOND = 1.25;
const PULSE = 0.018; // cuánto crece la bocina con cada compás
const LOUD_PULSE = 0.03;
const LOUD_SECONDS = 3;
const FADE_SECONDS = 0.6;

export const createPlaying: CreateAnimation = ({ part }) => {
	const record = part("record");
	const crank = part("crank");
	const horn = part("horn");
	let time = Math.random() * 10;
	let loud = 0; // segundos que le quedan al volumen alto

	return {
		update: (elapsedMs) => {
			const seconds = elapsedMs / 1000;
			time += seconds;
			loud = Math.max(0, loud - seconds);
			// Visto desde arriba, el disco gira como las manecillas del reloj.
			record.rotation.y = (record.rotation.y - RECORD_SPEED * seconds) % TURN;
			crank.rotation.z = (crank.rotation.z - CRANK_SPEED * seconds) % TURN;

			const volume = MathUtils.smoothstep(Math.min(loud, LOUD_SECONDS - loud), 0, FADE_SECONDS);
			const beat = time * BEATS_PER_SECOND;
			// Golpe que se apaga hasta el siguiente; uno de cada cuatro es más fuerte.
			const accent = Math.floor(beat) % 4 ? 0.6 : 1;
			const swell = Math.sin((beat % 1) ** 0.6 * Math.PI);
			horn.scale.setScalar(1 + MathUtils.lerp(PULSE, LOUD_PULSE, volume) * accent * swell);
		},
		onEnter: () => {
			if (!loud) loud = LOUD_SECONDS;
		},
	};
};
