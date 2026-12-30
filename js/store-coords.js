/* Exact store positions, taken from each store's Google Maps listing (2026-12-30).
   Key = the "Google maps link" cell in the store sheet. A store that is not listed
   here is placed by its city instead (see locator-sync.js). */
const BK_STORE_COORDS = {
  "https://maps.app.goo.gl/Pkfz1EhDSDTMZ3NDA": [11.01184, 76.94736], // R.S. Puram, Coimbatore
  "https://maps.app.goo.gl/c3PKf7pB1y8U2TTt7": [11.02028, 76.93969], // Saibaba Colony, Coimbatore
  "https://maps.app.goo.gl/wruQRXs56rmP76nX8": [26.15604, 85.89891], // Kathalbari, Darbhanga
  "https://maps.app.goo.gl/MtNZ7GhHaM5zFC1i8": [25.14598, 82.58133], // Aghauli, Mirzapur
  "https://maps.app.goo.gl/nUUHTgE9A6pF2LLN7": [23.81179, 86.45607], // Saraidhela, Dhanbad
  "https://maps.app.goo.gl/3ymrxd1uZkN2Rtd37": [10.01586, 77.48298], // NRT Nagar, Theni
  "https://maps.app.goo.gl/pt2B5KcyM4F59w9g9": [28.02157, 73.29958], // Bikaner, Bikaner
  "https://maps.app.goo.gl/E7gMFQ63KpEi9nEQ8": [12.98088, 77.56387], // Lulu Mall, Bengaluru
  "https://maps.app.goo.gl/gZABaeqbC3xjSVwn9": [16.50269, 80.66501], // Teacher's Colony, Vijayawada
  "https://maps.app.goo.gl/2FBVyaqk5yuwPbXFA": [25.61238, 85.12944], // Kidwaipuri, Patna
  "https://maps.app.goo.gl/KhxuT6YsAsbwS8TK6": [25.62056, 85.04591], // Danapur, Patna
  "https://maps.app.goo.gl/trXaaKrJJ7b1N5g98": [24.50558, 86.70851], // Satsang Gate, Deoghar
  "https://maps.app.goo.gl/DuLzhkgf3mWvm26U8": [31.62337, 74.87927], // Golden Temple Road, Amritsar
  "https://maps.app.goo.gl/Ym9MpaoBAAaeaFpQ6": [22.53334, 88.35146], // Bhowanipore, Kolkata
  "https://maps.app.goo.gl/Nd6fHut9SCptsKNW9": [13.08468, 80.21203], // Anna Nagar, Chennai
  "https://maps.app.goo.gl/9LHW5Wg834tyUvFa7": [12.9969, 80.25173], // Adyar, Chennai
  "https://maps.app.goo.gl/bDgXAw9hVGXp2Abg9": [13.08312, 80.26217], // Vepery, Chennai
  "https://maps.app.goo.gl/btv3M3ydkbBsS8VN9": [22.50223, 88.35609], // Lake Gardens, Kolkata
  "https://maps.app.goo.gl/SBjCKg6jhif7ptbb8": [21.1422, 79.06133], // Dharampeth, Nagpur
  "https://maps.app.goo.gl/zGFuqCc1JMWyN3Zy5": [28.58599, 77.39851], // Sector 120, Noida
  "https://maps.app.goo.gl/PtGiwav7BgBhhsaG7": [22.60588, 88.41101], // Bangur Avenue, Kolkata
  "https://maps.app.goo.gl/Tyk7GxsqT91yZnd79": [11.33277, 77.71912], // Surampatti Nall Road, Erode
  "https://maps.app.goo.gl/sDuna8sTRQDyQLY18": [8.31569, 77.09976], // Uchakkada, Uchakkada
  "https://maps.app.goo.gl/U3VR37DZv4UhSNiM7": [29.6225, 74.31835], // Hanumangarh, Hanumangarh
  "https://maps.app.goo.gl/bmogzw9kCV4LNVgW6": [11.02355, 76.91132], // Vadavalli, Coimbatore
  "https://maps.app.goo.gl/hsopjEkVCP6zxrf36": [18.93201, 72.82776], // Churchgate, Mumbai
  "https://maps.app.goo.gl/jhQ9RdnTcU78CZQm8": [18.59874, 73.76856], // Wakad, Pune
  "https://maps.app.goo.gl/ufSYbVhZaHrvKMe86": [18.55706, 73.94702], // Kharadi, Pune
  "Bombay Kulfi Ice Creams- Ulkanagari": [19.85981, 75.34299], // Ulkanagari, Chhatrapati Sambhajinagar
  "https://maps.app.goo.gl/DrxfGHLVYPPvaiBX7": [21.14822, 72.79851], // New City Light Road, Surat
  "https://maps.app.goo.gl/5yprYqPXd4nwSWRL7": [28.39242, 77.03022], // Elan Epic Mall, Gurugram
  "https://maps.app.goo.gl/5ZguZSnKwfmxbRaD7": [28.39253, 77.03015], // DevGn Cinex (Epic Mall), Gurugram
  "https://maps.app.goo.gl/Zxn9hQq6i42RV5kW6": [21.21792, 81.33257], // Bhilai, Bhilai
  "https://maps.app.goo.gl/c37zSKMp4ydWo2sm9": [12.97799, 77.57584], // Kapali Mall, Bengaluru
  "Bombay Kulfi Ice Creams - Phursungi": [18.47568, 73.95749], // Phursungi, Pune
  "https://maps.app.goo.gl/fBdf5RuNYBYDzhv3A": [18.65476, 73.74437], // Ravet, Pune
  "https://maps.app.goo.gl/SpHCpxsdnDq7ps2e8": [18.67235, 73.83152], // Moshi, Pune
  "https://maps.app.goo.gl/fvm7NHZQDsDrr6WH8": [19.12042, 74.74554], // Ahilyanagar, Ahilyanagar
  "https://maps.app.goo.gl/swD3P6wMrWJsSgWAA": [18.64434, 73.84534], // Indrayani Nagar, Pune
  "https://maps.app.goo.gl/cT4kMpRkGCwAFikHA": [22.59195, 88.34161], // Howrah, Howrah
  "https://maps.app.goo.gl/RmHxY5M3srrVd6B68": [18.59339, 73.79586], // Pimple Saudagar, Pune
  "https://maps.app.goo.gl/oGJgcEeq5ykR7X7s8": [30.87241, 76.99682], // Jabli, Solan
  "https://maps.app.goo.gl/4U3as4WhDMUR5MYc7": [26.90917, 75.71238], // Rangoli Plaza, Jaipur
  "https://maps.app.goo.gl/791pSN7jJm8U5peu7": [17.67033, 75.90191], // Solapur, Solapur
  "https://share.google/LYgam4VRUxddrkXUI": [18.49497, 73.81185], // Dahanukar Colony, Kothrud, Pune
  "https://share.google/TL53WOGVDw5juPGfp": [20.39691, 72.89253], // Vapi, Vapi
  "https://share.google/YeQ8AGWq2Pj8kRdav": [26.49144, 74.631], // Ajmer, Ajmer
  "https://maps.app.goo.gl/sHQHqhP12cnbdkwRA": [22.53467, 88.25475], // Santoshpur Station Road, Kolkata
  "https://maps.app.goo.gl/SiH2pY6VZX4S25zX6": [22.56467, 88.32751], // Foreshore Road, Howrah
  "https://maps.app.goo.gl/Wv291WgUGSXp9gKn9": [15.28408, 73.97474], // Madgaon, Goa
  "https://share.google/rf0ZVpiEguk2a6f3f": [15.36394, 75.12285], // Vidya Nagar, Hubballi
  "https://share.google/OFH1MbNO6X53bAu89": [13.04799, 80.26501], // Royapettah, Chennai
  "https://maps.app.goo.gl/WGt77swKQez5kCCe6": [18.65367, 73.76498], // Nigdi, Pune
  "https://maps.app.goo.gl/gcqTuRwjzSoR4JEd9": [18.55081, 73.79173], // Pashan, Pune
  "https://maps.app.goo.gl/k2M2jHQjCM3FigHHA": [13.05078, 80.21498], // Vadapalani, Chennai
  "https://maps.app.goo.gl/DG7fR83RBuWknTj2A": [26.894, 75.82553], // Raja Park, Jaipur
  "https://maps.app.goo.gl/zypFDT4eLrRKufvp7": [17.42549, 78.54934], // Nacharam, Secunderabad
  "https://share.google/9srkhIMHXXO4sv8xY": [12.98245, 77.60712], // Commercial Street, Bengaluru
  "https://maps.app.goo.gl/GiLxt2hp2GW7MADP7": [17.43465, 78.33498], // Gachibowli, Hyderabad
  "https://share.google/oz11zcn3oAElSxhcU": [13.08353, 77.64342], // Bhartiya City Mall, Bengaluru
  "https://maps.app.goo.gl/DUNZVU4XjpbUt9QL9": [23.188, 75.77457], // Ujjain, Ujjain
  "https://maps.app.goo.gl/2qu2Yrazri67zES48": [32.25676, 75.63848], // Pathankot, Pathankot
  "https://maps.app.goo.gl/brCQZpBfjg1RHinC6": [19.02783, 73.0162], // Nerul, Navi Mumbai
  "https://maps.app.goo.gl/D7D8m6utRdyxa49D7": [18.61241, 73.75222], // Tathawade, Pune
  "https://maps.app.goo.gl/kdAr9hzfixebmU9S9": [28.64136, 77.36583], // Ghaziabad, Ghaziabad
  "https://maps.app.goo.gl/4quuxrtyhvQ6aBf66": [20.47821, 85.82539], // Cuttack, Cuttack
  "https://maps.app.goo.gl/Y2Tufd2V5eLXzeDe7": [18.50806, 73.79016], // Bhusari Colony, Kothrud, Pune
  "https://maps.app.goo.gl/S3fy1Pito74BLBCs8": [28.63611, 77.11832], // Shubash Nagar, New Delhi
  "https://maps.app.goo.gl/YLSGEdPDsBzuXb858": [28.59232, 77.43666], // Greater Noida, Greater Noida
  "https://maps.app.goo.gl/iyEcKfKGMZtiU1BU8": [18.57984, 73.77054], // Balewadi, Pune
  "https://maps.app.goo.gl/TvReG9ED9m7w1reA8": [20.22217, 85.86049], // Cuttack-Puri Bypass Road, Bhubaneswar
  "https://maps.app.goo.gl/wYEqm3sTF7f2yHcm6": [22.46072, 70.03804], // Jamnagar, Jamnagar
  "https://maps.app.goo.gl/g7FTRmUt8Snkbh126": [18.55341, 73.80725], // Aundh, Pune
  "https://share.google/FsShrrGMVVFHPTBcp": [15.40154, 74.01185], // Ponda, Goa
  "https://share.google/mAcigQgcyfsrE9mHK": [11.37282, 77.64464], // Avenue Mall, Erode
  "https://share.google/GgtCxncqKXTJ0ebmc": [12.8742, 77.53981], // Vajarahalli, Bengaluru
  "https://share.google/hHK8PlKCU6dp6zc2G": [17.39948, 78.48083], // Hyderguda, Hyderabad
  "https://share.google/V1FBtFWOs5EWHTROE": [12.84158, 77.67659], // M5 Mall, Bengaluru
  "https://maps.app.goo.gl/EGeSQ9stgv9jJaNQ8": [18.65554, 73.72113], // Kivale, Pune
  "https://maps.app.goo.gl/c1WrELkxru4vuvzA6": [18.47956, 73.90141], // Kondhwa, Pune
  "https://maps.app.goo.gl/urjF9S3Ci2pCbBVo6": [27.79298, 77.01181], // Firozpur Jhirka, Firozpur Jhirka
  "https://maps.app.goo.gl/rdrSM38cw3DTv1tq7": [21.1432, 72.88551], // Dindoli, Surat
  "https://maps.app.goo.gl/63ZawJ9BrgQm5VHi7": [28.57923, 77.37822], // Sector 75, Noida
  "https://maps.app.goo.gl/KpEtNLiPra3gzDfi7": [18.58006, 73.73595], // Hinjawadi, Pune
  "https://maps.app.goo.gl/WbKEzpN8CQugKUj69": [26.17062, 91.7622], // Ulubari, Guwahati
  "https://maps.app.goo.gl/EDCjcmvqzJkyxZtF9": [26.12422, 91.8061], // Jayanagar, Guwahati
  "https://maps.app.goo.gl/7NGKHpJygmnKiBEf6": [27.73621, 76.98392], // IOCL 69, Haryana
  "https://maps.app.goo.gl/SDddqqnsgbVXL5x47": [21.20705, 72.76764], // Gaurav Path Road, Surat
  "https://maps.app.goo.gl/6bcib9KRSDL5pvDG6": [26.87648, 80.9912], // Indira Nagar, Lucknow
  "https://maps.app.goo.gl/Zbbd6z2TzA8kdk249": [21.23169, 72.87573], // Mota Varachha, Surat
  "https://maps.app.goo.gl/KT5wabPQXtHH47hL9": [13.07106, 77.6169], // Jakkur, Bengaluru
  "https://share.google/6M10zRnVaKfQKs9rc": [23.01797, 72.45852], // South Bopal, Ahmedabad
  "https://maps.app.goo.gl/rNp2Ghr9hP6CgfgKA": [19.25114, 72.98171], // Thane West, Thane
  "https://maps.app.goo.gl/ByMHXduaNhyeB8yC6": [11.13344, 77.32462], // Easwaran Nagar, Tirupur
  "https://maps.app.goo.gl/1GChmGYfpU85TYzAA": [15.49534, 73.82161], // Panaji, Panaji
  "https://maps.app.goo.gl/yqhFzAJWBCNNg4g68": [30.81209, 75.16467], // Moga, Moga
  "https://maps.app.goo.gl/F57mujgYHz1UaDfCA": [12.7939, 80.02404], // Annasalai, Chennai, Chennai
  "https://maps.app.goo.gl/heETBCDERspZaMgz9": [17.41045, 78.34644], // Financial District, Nanakramguda, Hyderabad
  "https://maps.app.goo.gl/HqwouuqfVtcoGtTeA": [20.23238, 85.84122], // Samantarapur, Bhubaneswar
  "https://maps.app.goo.gl/4xPoKQskEbFMuvW77": [18.62886, 73.73597], // Punawale, Pune
  "https://maps.app.goo.gl/UuHqNw739gg8fzjXA": [20.26829, 72.98306], // Silvassa, Silvassa
  "https://share.google/h6FtIv4Mo7gGWZdeC": [12.94999, 77.70024], // Marathahalli, Bengaluru
  "https://share.google/3koI1Mq6Q61Hp6Y1c": [23.03732, 72.51548], // Bodakdev, Ahmedabad
  "https://maps.app.goo.gl/pjZhTQCmh5aozdxr9": [12.87115, 80.22642], // OMR, Chennai
  "https://maps.app.goo.gl/5BxfRi8VzxgYhv5w6": [18.51028, 73.93982], // Hadapsar, Pune
  "https://share.google/6iET8jsGVg4IplaXG": [13.07503, 77.55789], // Vidyaranyapura, Bengaluru
  "https://share.google/8mbH5AUeg2AdiHIWo": [19.21179, 72.87652], // Thakur Village, Mumbai
  "https://share.google/uydIQnFPmVcHBX69e": [18.59298, 73.74867], // New Wakad, Pune
  "https://maps.app.goo.gl/dhUh8V8vaVNRj3va6": [1.35208, 103.81984], // Singapore, Singapore
};
