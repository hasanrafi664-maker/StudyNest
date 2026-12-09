# StudyNest Super Admin সেটআপ (বাংলা)

## কী যোগ হয়েছে
- আলাদা `/admin/login` এবং `/admin` Super Admin area
- Admin overview: student, course, note, deadline ও suspended student count
- Student search এবং account suspend/activate
- সব course ও note-এর read-only inventory
- Backend-এর প্রতিটি `/api/admin` route-এ `requireAuth` + `requireAdmin`
- Public registration সবসময় `student` role তৈরি করে; browser থেকে role পাঠিয়ে admin হওয়া যাবে না
- পুরোনো User record-এ role/status না থাকলে server start-এ সেগুলো student/active হিসেবে migrate হয়

## ইনস্টল করার আগে
1. VS Code-এ `npm run dev` চালু থাকলে Terminal-এ `Ctrl + C` চাপুন।
2. File Explorer-এ বর্তমান `studynest-project` folder copy করে `studynest-project-backup` নামে রাখুন।
3. এই update ZIP-টি extract করে এর ভেতরের folder/file-গুলো আপনার বর্তমান `studynest-project` folder-এর ওপর copy করুন এবং Replace অনুমতি দিন।
4. **আপনার `server/.env` ফাইল overwrite করবেন না।** এই update ZIP-এ কোনো `.env` secret নেই।

## প্রথম Super Admin তৈরি
1. `server/.env` খুলুন এবং নিচের তিনটি লাইন সাময়িকভাবে যোগ করুন। নিজের নতুন Admin email/password ব্যবহার করুন। Password কমপক্ষে 12 অক্ষরের হবে।

```env
SUPER_ADMIN_NAME=StudyNest Super Admin
SUPER_ADMIN_EMAIL=আপনার-নতুন-admin-email
SUPER_ADMIN_PASSWORD=আপনার-নতুন-শক্তিশালী-password
```

2. Project root (`studynest-project`) থেকে terminal চালিয়ে লিখুন:

```powershell
npm.cmd run admin:create
```

3. `Super Admin created successfully` দেখালে `server/.env` থেকে `SUPER_ADMIN_PASSWORD` লাইনটি মুছে দিন (ইচ্ছা করলে SUPER_ADMIN_NAME ও SUPER_ADMIN_EMAIL-ও মুছে ফেলতে পারেন) এবং `Ctrl + S` চাপুন।
4. Terminal-এ project চালু করুন:

```powershell
npm.cmd run dev
```

5. Browser-এ খুলুন: `http://localhost:5173/admin/login`
6. উপরের ধাপ 1-এ দেওয়া Admin email ও password দিয়ে login করুন।

**গুরুত্বপূর্ণ:** Admin creation script ইচ্ছাকৃতভাবে আগে থেকে থাকা email-কে admin-এ promote করে না। নতুন dedicated email ব্যবহার করুন। কোনো Student account-এর role সরাসরি MongoDB-তে বদলাবেন না।

## Student account ও data
- আগের Student login, registration, dashboard, courses, notes ও deadlines-এর route অপরিবর্তিত রাখা হয়েছে।
- বিদ্যমান account-গুলো `student` এবং `active` হিসেবে migrate হবে; course/note/task data delete বা reset করা হয় না।
- Student management page-এ শুধু student account দেখা যায়। Admin account student তালিকায় আসে না।
- Suspend করলে user পরবর্তী login/API request-এ access হারাবে। Reactivate করলে আবার access পাবে।

## যাচাই
- Student login: `http://localhost:5173/login`
- Admin login: `http://localhost:5173/admin/login`
- Admin overview: `http://localhost:5173/admin`
- Student management: `http://localhost:5173/admin/users`
- Course inventory: `http://localhost:5173/admin/courses`
- Notes inventory: `http://localhost:5173/admin/notes`
- API health: `http://localhost:5000/api/health`

Admin course/note pages এখন পর্যবেক্ষণ-ভিত্তিক (read-only); Student-এর মূল course/note content মুছে ফেলার ঝুঁকি এড়াতে destructive admin actions যোগ করা হয়নি।
