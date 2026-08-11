# Image Files for Treino Cards

This directory contains the following images for the ficha cards:

- `braço.png`: Used for treinos focusing on upper body (braços, bíceps, tríceps, peito, chest, superiores)
- `costas.png`: Used for treinos focusing on back (costas, dorsal, back, puxada, remada, trap)
- `perna.png`: Used for treinos focusing on lower body (pernas, leg, inferiores, glúteo, quadríceps)

## How Images Are Selected

The system automatically chooses which image to display based on keywords in the treino name:

1. If the treino name contains words like "perna", "leg", "inferiores", etc., it uses `perna.png`
2. If the treino name contains words like "costa", "dorsal", "back", etc., it uses `costas.png`
3. If the treino name contains words like "braço", "bícep", "trícep", "peito", etc., it uses `braço.png`
4. If no keywords are matched, it defaults to `braço.png`

The letters A, B, C are still assigned sequentially based on the order of the treinos, but the images are now chosen based on the content of the treino name.

If the images are not present, the code will fall back to using colored backgrounds. 