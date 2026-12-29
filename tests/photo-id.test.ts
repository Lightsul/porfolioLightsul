import { describe, expect, it } from 'vitest';
import { photoIdFromFile } from '../scripts/photo-id';

describe('identifiant de photo', () => {
  it('vient du nom de fichier, sans la position', () => {
    expect(photoIdFromFile('photo/DSC02434 2.jpg')).toBe('dsc02434-2');
    expect(photoIdFromFile('photo/_MG_9137.jpg')).toBe('mg-9137');
    expect(photoIdFromFile('photo/cyberpunk_v2.JPG')).toBe('cyberpunk-v2');
    expect(photoIdFromFile('photo/Été au lac.jpeg')).toBe('ete-au-lac');
  });
});
