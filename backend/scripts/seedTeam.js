const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const TeamMember = require('../models/TeamMember');
const { isCloudinaryConfigured, uploadBufferImage } = require('../utils/alumniUpload');

const TEAM_ASSETS_DIR = path.resolve(__dirname, '..', '..', 'frontend', 'src', 'assets', 'team');
const TEAM_ASSET_FOLDER = 'Aarogya/team';

const TEAM_SEED_DATA = [
  // Student Coordinators
  { name: 'Aman Gautam', position: 'Student Coordinator', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877393/msuxsbculbsby5efqfqb.webp', cloudinaryPublicId: 'msuxsbculbsby5efqfqb' },
  { name: 'Amrinder Singh', position: 'Student Coordinator', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877394/ojq17bylijmu9zqtk2mc.webp', cloudinaryPublicId: 'ojq17bylijmu9zqtk2mc' },
  { name: 'Pratistha Jadia', position: 'Student Coordinator', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877395/q3bl9ukvfr88gmx1ldvw.webp', cloudinaryPublicId: 'q3bl9ukvfr88gmx1ldvw' },

  // Mentors
  { name: 'Sarthak Maheshwari', position: 'Mentor', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877396/nzz2pfxe7gexs3bwoeox.webp', cloudinaryPublicId: 'nzz2pfxe7gexs3bwoeox' },
  { name: 'Abhishek Yadav', position: 'Mentor', objectPos: '50% 56%', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877397/japijezwdglkcw3qcmto.webp', cloudinaryPublicId: 'japijezwdglkcw3qcmto' },
  { name: 'Anuj Yadav', position: 'Mentor', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877398/yk4edwuuprehwc1tspfz.webp', cloudinaryPublicId: 'yk4edwuuprehwc1tspfz' },

  // Technical Team
  { name: 'Ajay Saini', position: 'Technical Head', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877398/yqaxyldojdoyafiqromu.webp', cloudinaryPublicId: 'yqaxyldojdoyafiqromu' },
  { name: 'Dipesh Rewar', position: 'Technical Head', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877399/a6ltpatyjorwlckerg2s.webp', cloudinaryPublicId: 'a6ltpatyjorwlckerg2s' },
  { name: 'Pradeep Kumar Awasthi', position: 'Technical Lead', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877400/dwgzuwdjizrkokbrwmxc.webp', cloudinaryPublicId: 'dwgzuwdjizrkokbrwmxc' },
  { name: 'Vrinda', position: 'Technical Lead', objectPos: '50% 72%', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877401/hitag94xe5mtcqrwrauc.webp', cloudinaryPublicId: 'hitag94xe5mtcqrwrauc' },
  { name: 'Kritika Joshi', position: 'Technical Executive', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877401/svyvddcbnszl5xsjebgy.webp', cloudinaryPublicId: 'svyvddcbnszl5xsjebgy' },
  { name: 'Nikhil Yadav', position: 'Technical Executive', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877402/zmdodwc7xtdpqqqqqszu.webp', cloudinaryPublicId: 'zmdodwc7xtdpqqqqqszu' },

  // Outreach Team
  { name: 'Rahul Saini', position: 'Outreach Head', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877403/iubbg9chuedz4z0a1ge6.webp', cloudinaryPublicId: 'iubbg9chuedz4z0a1ge6' },
  { name: 'Archita', position: 'Outreach Head', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877403/fjtfxcrhvhkts3tuczrc.webp', cloudinaryPublicId: 'fjtfxcrhvhkts3tuczrc' },
  { name: 'Harshita', position: 'Outreach Head', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877404/wyk3ypt2bu8c5nlza7lf.webp', cloudinaryPublicId: 'wyk3ypt2bu8c5nlza7lf' },
  { name: 'Shivank Shukla', position: 'Outreach Executive', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877405/sjfpkfvbkj2c83goo2qc.webp', cloudinaryPublicId: 'sjfpkfvbkj2c83goo2qc' },
  { name: 'Tanisha', position: 'Outreach Executive', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877405/hziaeztl4x3wsqkoxqz9.webp', cloudinaryPublicId: 'hziaeztl4x3wsqkoxqz9' },
  { name: 'Pankaj Sharma', position: 'Outreach Executive', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877406/i2ecyrnum9ur5xnm6egp.webp', cloudinaryPublicId: 'i2ecyrnum9ur5xnm6egp' },

  // Management Team
  { name: 'Ayush Yadav', position: 'Management Head', objectPos: '65% 60%', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877407/wst0fk3dcdoqssklfs0h.webp', cloudinaryPublicId: 'wst0fk3dcdoqssklfs0h' },
  { name: 'Sourav Sharma', position: 'Management Head', objectPos: '50% 48%', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877408/euqgompvs5rxurlzjyrr.webp', cloudinaryPublicId: 'euqgompvs5rxurlzjyrr' },
  { name: 'Karan Bhagel', position: 'Management Lead', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877408/w8u2rdryffdxizqxtvwb.webp', cloudinaryPublicId: 'w8u2rdryffdxizqxtvwb' },
  { name: 'Basant', position: 'Management Lead', objectPos: '50% 44%', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877409/plmrera5mjknl1kxgg6m.webp', cloudinaryPublicId: 'plmrera5mjknl1kxgg6m' },
  { name: 'Unnati', position: 'Management Executive', objectPos: '42% 85%', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877410/kwp9967dx3z6hxrfzgqz.webp', cloudinaryPublicId: 'kwp9967dx3z6hxrfzgqz' },
  { name: 'Jigyasa', position: 'Management Executive', objectPos: '50% 15%', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877411/psbi6cztfyrvdxjyd54b.webp', cloudinaryPublicId: 'psbi6cztfyrvdxjyd54b' },
  { name: 'Aakash', position: 'Management Executive', objectPos: '50% 18%', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877411/taayymiebd5tlu40jydw.webp', cloudinaryPublicId: 'taayymiebd5tlu40jydw' },

  // Design Team
  { name: 'Muskan', position: 'Design Head', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877412/eyts8as3g4wcnladwjzb.webp', cloudinaryPublicId: 'eyts8as3g4wcnladwjzb' },
  { name: 'Ayush Soni', position: 'Design Head', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877413/fvradyighpbasdviesn4.webp', cloudinaryPublicId: 'fvradyighpbasdviesn4' },
  { name: 'Diya Joshi', position: 'Design Lead', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877414/q1qpkwjyt6ljbublmycf.webp', cloudinaryPublicId: 'q1qpkwjyt6ljbublmycf' },
  { name: 'Ayush Gupta', position: 'Design Lead', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877414/anzfsoxcmllhdahphugi.webp', cloudinaryPublicId: 'anzfsoxcmllhdahphugi' },
  { name: 'Karan Gupta', position: 'Design Executive', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877415/gdxhnpaq3l1qmoouukft.webp', cloudinaryPublicId: 'gdxhnpaq3l1qmoouukft' },

  // Social Media Team
  { name: 'Aditi Mahajan', position: 'Social Media Head', objectPos: '50% 40%', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877416/n04xepp4s8ufxsiksmnd.webp', cloudinaryPublicId: 'n04xepp4s8ufxsiksmnd' },
  { name: 'Sakshi', position: 'Social Media Lead', objectPos: '50% 58%', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877417/jbmnzr6wvcjdw346svrc.webp', cloudinaryPublicId: 'jbmnzr6wvcjdw346svrc' },
  { name: 'Gurmeet Singh', position: 'Social Media Lead', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877418/jivyp1zqlgew80s6gzhd.webp', cloudinaryPublicId: 'jivyp1zqlgew80s6gzhd' },
  { name: 'Aryan Shukla', position: 'Social Media Executive', objectPos: '50% 62%', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877419/uohatx0ze9rnztvrxxmy.webp', cloudinaryPublicId: 'uohatx0ze9rnztvrxxmy' },
  { name: 'Atharva', position: 'Social Media Executive', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877419/fzjvrj8711qqkl77c3lw.webp', cloudinaryPublicId: 'fzjvrj8711qqkl77c3lw' },

  // Content Team
  { name: 'Anshu Verma', position: 'Content Head', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877420/ualvk9ojkgaqbhgy5szr.webp', cloudinaryPublicId: 'ualvk9ojkgaqbhgy5szr' },
  { name: 'Ashish Gautam', position: 'Content Head', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877421/gzxkg6j9vkzyfh3je6c2.webp', cloudinaryPublicId: 'gzxkg6j9vkzyfh3je6c2' },
  { name: 'Tanishqa', position: 'Content Lead', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877421/e2e5uz1vet4oetkmv1rk.webp', cloudinaryPublicId: 'e2e5uz1vet4oetkmv1rk' },
  { name: 'Ansh Kailwal', position: 'Content Lead', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877422/o4gwoiohoenbotfcjknc.webp', cloudinaryPublicId: 'o4gwoiohoenbotfcjknc' },
  { name: 'Bhavy', position: 'Content Executive', cloudinaryUrl: 'https://res.cloudinary.com/klhwrmgo/image/upload/v1798877423/kpdy5ussr2eeklg4n4bz.webp', cloudinaryPublicId: 'kpdy5ussr2eeklg4n4bz' },
];

const isCloudinaryUrl = (url = '') => /^https:\/\/res\.cloudinary\.com\//.test(url);

const mimeFromFilename = (fileName) => {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  return 'image/webp';
};

const seedTeam = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured in backend/.env.');
  }

  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
  console.log('MongoDB connected for team seeding.');

  let seededCount = 0;

  for (let index = 0; index < TEAM_SEED_DATA.length; index += 1) {
    const member = TEAM_SEED_DATA[index];
    const objectPos = member.objectPos || '50% 28%';
    let profilePic = member.cloudinaryUrl || '';
    let cloudinaryPublicId = member.cloudinaryPublicId || '';

    if (!isCloudinaryUrl(profilePic) && member.localFile) {
      if (!isCloudinaryConfigured()) {
        throw new Error('Cloudinary credentials are not configured in backend/.env.');
      }
      const filePath = path.join(TEAM_ASSETS_DIR, member.localFile);
      if (!fs.existsSync(filePath)) {
        throw new Error(`Missing local image for ${member.name}: ${filePath}`);
      }
      const buffer = fs.readFileSync(filePath);
      const uploadResult = await uploadBufferImage(
        { buffer, mimetype: mimeFromFilename(member.localFile), originalname: member.localFile },
        { assetFolder: TEAM_ASSET_FOLDER, returnFullResult: true }
      );
      profilePic = uploadResult.secure_url;
      cloudinaryPublicId = uploadResult.public_id;
    }

    if (!isCloudinaryUrl(profilePic)) {
      throw new Error(`Invalid Cloudinary URL for ${member.name}: ${profilePic}`);
    }

    await TeamMember.findOneAndUpdate(
      { name: member.name, position: member.position },
      {
        $set: {
          name: member.name,
          position: member.position,
          profilePic,
          cloudinaryPublicId,
          objectPos,
          displayOrder: index,
          isPublic: true,
        },
      },
      { returnDocument: 'after', upsert: true, runValidators: true }
    );
    seededCount += 1;
  }

  const totalInDb = await TeamMember.countDocuments();
  console.log(`Seed complete! Upserted: ${seededCount}, Total TeamMember docs in DB: ${totalInDb}`);

  await mongoose.disconnect();
};

seedTeam().catch(async (error) => {
  console.error('Team seed failed:', error.message || error);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
