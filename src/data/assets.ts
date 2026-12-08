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

  // Exact Figma SVGs
  icons: {
    plus: assetUrl('assets/3bcc1d19-1e6f-4784-93b8-782d9ce04a22.svg'),
    plusWhite: assetUrl('assets/e811c130-a7d7-44a9-b4b3-9ee0f893ce78.svg'),
    chevronDown: assetUrl('assets/6843eba3-8d00-4def-93eb-1abc83db50e8.svg'),
    chevronRight: assetUrl('assets/c5dfd95d-8849-4927-85ab-8c38a77acffd.svg'),
    chevronLeft: assetUrl('assets/b5627a00-2e03-4f59-a0f1-2035e27c2f4c.svg'),
    search: assetUrl('assets/824bb24f-8b99-4b9b-bd33-246adb69f678.svg'),
    read: assetUrl('assets/0c6c0c89-b6fa-4f5d-8b08-3ae765aee7ce.svg'),
    mention: assetUrl('assets/b18001de-0dc2-4437-ac6f-8beef577cb3b.svg'),
    navFeed: assetUrl('assets/ba3d4ffb-6b5b-4793-8f4b-9d37458d1195.svg'),
    navChats: assetUrl('assets/8482ad05-a5dd-43c2-9c66-f2acd999ea90.svg'),
    navChatsInactive: assetUrl('assets/498edb75-6eea-4551-baf9-45cedd7b20ed.svg'),
    agentLogo: assetUrl('assets/32b7eab8-96cf-4209-ac67-2ed61be36422.svg'),
    menu: assetUrl('assets/67934702-de52-4878-bf4d-e6688d92678c.svg'),
    folderPlus: assetUrl('assets/879a48c7-d6d8-4b80-8336-eb91267d3117.svg'),
    folderTab: assetUrl('assets/34221c06-3267-4bcc-a6b8-23a9b450b70a.svg'),
    pencil: assetUrl('assets/ec32c6ce-65da-40cc-8c0d-f170dade1d2d.svg'),
    modePersonal: assetUrl('assets/0997ead2-5c59-411e-be40-7cfb2ac6f505.svg'),
    modeWork: assetUrl('assets/a5a87e08-b651-40f9-818b-cf6b3859a00f.svg'),
    modeHobby: assetUrl('assets/371db924-807b-4485-ad7b-4ea121e59743.svg'),
    moreDots: assetUrl('assets/797fb121-0379-4025-bfeb-160c86d33e5d.svg'),
    profileBell: assetUrl('assets/7fd71e34-09ba-466f-9157-80bf985b98ef.svg'),
    profileFolder: assetUrl('assets/a2ffc391-4f9a-45a4-b9e6-0f55593701d7.svg'),
    profileTheme: assetUrl('assets/10e76ecc-7192-4872-9940-2434ddc02d6d.svg'),
    profileCamera: assetUrl('assets/4b74a7e0-c8ef-4623-a8a6-e02e78ec71c5.svg'),
    profileLock: assetUrl('assets/d99fcad8-efd8-466f-ba4c-dca2b386a251.svg'),
    profileUsers: assetUrl('assets/335e766b-290e-401e-b5eb-94e342999fc8.svg'),
    profileId: assetUrl('assets/ea7ed077-a702-46db-82c1-6b2d7d3edbb3.svg'),
    profileUpload: assetUrl('assets/faaa3ac7-fccb-4cbb-b518-23c6b9a29917.svg'),
    callMicSmall: assetUrl('assets/3c521520-6248-41a1-9b9c-ab41b654f9ad.svg'),
    callSpeaker: assetUrl('assets/27472948-3530-4e78-8682-2d2f751ae732.svg'),
    callMicOn: assetUrl('assets/2d234463-c843-4dcd-933a-647968dbef8c.svg'),
    callCameraOff: assetUrl('assets/432d8b9a-0af3-4860-b068-53c58ec922a9.svg'),
    callMore: assetUrl('assets/2165a2c3-62d4-4e81-b008-6618c114b01d.svg'),
    callEnd: assetUrl('assets/d0b5164f-8219-4dce-b219-d07176d29441.svg'),
    callMinimize: assetUrl('assets/6197cbb9-e9fd-4cc4-b8db-a8b66e2b72f1.svg'),
    callFlipCam: assetUrl('assets/9c830a25-5f05-4996-ad3b-bc8e0b713fa9.svg'),
    callUsers: assetUrl('assets/432cbdba-788a-4557-bd1d-d7c3fa1b8a46.svg'),
    callChat: assetUrl('assets/68d2ddd8-3fa8-4d9b-ba7e-fc14970c1bd3.svg'),
    close: assetUrl('assets/265eca77-a83b-47ee-b2ee-8168a40e2560.svg'),
    tick: assetUrl('assets/d55492f3-df82-43e5-872b-f1cae86ca812.svg'),
  },
} as const;
