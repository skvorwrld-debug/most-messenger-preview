// Local downloaded Figma static assets (from public/assets/)
// Zero temporary Figma URLs remain in code.

export const assetUrl = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

const CONTACT_AVATARS = {
  bella: assetUrl('assets/contact-avatars/bella.jpg'),
  nastya: assetUrl('assets/contact-avatars/nastya.jpg'),
  antonPapilov: assetUrl('assets/contact-avatars/anton-papilov.jpg'),
  anyaFilatova: assetUrl('assets/contact-avatars/anya-filatova.jpg'),
  artemPapilov: assetUrl('assets/contact-avatars/artem-papilov.jpg'),
  daria: assetUrl('assets/contact-avatars/daria.jpg'),
  alexandra: assetUrl('assets/contact-avatars/alexandra.jpg'),
  evgenia: assetUrl('assets/contact-avatars/evgenia.jpg'),
  antonBelyaev: assetUrl('assets/contact-avatars/anton-belyaev.jpg'),
} as const;

export const ASSETS = {
  ...CONTACT_AVATARS,
  agentMost: assetUrl('assets/90626007-b075-4ad1-8429-c874ae1a953e.png'),
  drMashi: assetUrl('assets/cab5f2b3-2905-493a-8af8-fe185ba36539.png'),
  bottomProfileAvatar: assetUrl('assets/dde73b2d-ab7e-49f0-8e67-a52103c83f24.png'),

  // Profile screen (step 74)
  profileBanner: assetUrl('assets/ce4c4aed-635e-45e5-8682-d338fae66e5e.png'),
  profileAvatar: assetUrl('assets/ae2c9d0d-153f-41bd-81a6-2199d3bc29e0.png'),
  profileBottomAvatar: assetUrl('assets/d37603eb-5e79-4b46-ac05-9366652c0a9e.png'),

  // Video call portraits (step 75)
  callLyudmila: assetUrl('assets/c93c6681-208b-4cc1-983e-2e2d9e3d0c11.png'),
  callDaria: CONTACT_AVATARS.daria,
  callNastya: CONTACT_AVATARS.nastya,

  // Materials previews (step 69)
  matShengen: assetUrl('assets/33ddeffe-daea-4094-b46c-a4fbe2033243.png'),
  matVacation: assetUrl('assets/c5007d7a-6915-4759-a9a6-ea4e32cd9692.png'),
  matInterior: assetUrl('assets/b19e4f6f-c1e2-4dbf-865c-c39dbdde4ba9.png'),
  matDog: assetUrl('assets/22e5f1c0-da23-41a4-bcbc-23678601a412.png'),
  matPersonalDocs: assetUrl('assets/62c6e25d-9990-437d-8c8b-84ae28193d40.png'),
  matTracks: assetUrl('assets/461b2f89-3eb7-4fd8-a73b-2e610702b018.png'),
  matMemes: assetUrl('assets/5dee4d28-79aa-4d50-9a1d-8d2daeb4fb25.png'),

  // Feed Bento editorial photos
  feedFashion: assetUrl('assets/feed-fashion.jpg'),
  feedSneakers: assetUrl('assets/feed-sneakers.jpg'),
  feedMountains: assetUrl('assets/feed-mountains.jpg'),
  feedCoffee: assetUrl('assets/feed-coffee.jpg'),
} as const;
