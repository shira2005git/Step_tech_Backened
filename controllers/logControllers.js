console.log("hello");
const mongoose = require('mongoose');
const Login = require("../models/login");
const login = require('../models/login');
const jwt=require('jsonwebtoken');

function generateJWTToken(user) {
  const token = jwt.sign({ id: user.id, name: user.name }, process.env.SECRET);
  return token;
}

//פונקצית הוספת משתמש
let sign_in = async (req, res) => {
    try {
        const newUser = new Login(req.body);
        console.log(newUser);
        await newUser.save();
          res.status(200).send({
            mess: 'user save success',
            user: newUser
    })
    } catch (err) {
        console.log(err)
        res.status(400).send(err);
    }
}

//החזרת כל המשתמשים
let getAllUser = async (req, res) => {
   
    try {
  
      const users=await Login.find()
      res.status(200).json(users)
  
    } catch (err) {
      
      console.log(err)
      res.status(400).send(err)
    }
  }


// התחברות ובדיקה אם משתמש זה קיים באמצעות שם משתמש וסיסמא
let sign_up = async (req, res) => {
  const { name, password } = req.body;

  try {
      const user = await Login.findOne({ name, password });

      if (!user) {
          return res.status(404).send("User not found");
      }

      // Assuming you have a function to generate JWT token
      const token = generateJWTToken(user);

      return res.status(200).json({ login: user, token: token });
  } catch (error) {
      console.error('Error in sign up:', error);
      return res.status(500).send("Internal server error");
  }
}




let checkUserExists = async (req, res) => {
  const { name } = req.body;

  try {
    // חפש אם משתמש עם שם זה קיים
    const user = await login.findOne({ name });

    if (user) {
      // אם נמצא משתמש, החזר אמת
      res.status(200).json({ exists: true });
    } else {
      // אם לא נמצא משתמש, החזר שקר
      res.status(200).json({ exists: false });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
}



let getNameSemMail = async (req, res) => {
  try {
      // שאילתת Mongoose לקבלת כל המשתמשים עם השדות הדרושים בלבד
      const users = await Login.find({}, 'name seminar email');

      // החזר את התשובה בפורמט JSON
      res.status(200).json(users);
  } catch (err) {
      // טיפול בשגיאות
      console.log(err);
      res.status(500).json({ message: 'Internal server error' });
  }
};





//מחיקת משתמש על פי השם שלו וצריך להכניס סיסמא(שם משתמש חייב להיות יחודי)
const delete_id = async (req, res) => {
  const { name, password } = req.body;

  try {
      // קבלת סיסמא ניהול מהקובץ .env
      const adminPassword = process.env.CODE_MANAGER;

      // בדוק אם הסיסמא שהוזנה תואמת לסיסמא ניהול
      if (password === adminPassword) {
          const deleteLogin = await Login.findOneAndDelete({ name });
          if (!deleteLogin) {
              return res.status(404).json({ message: "User not found" });
          }
          return res.status(200).json({ message: "User deleted successfully" });
      }

      // אם הסיסמא אינה סיסמא ניהול, בדוק אם הסיסמא תואמת לסיסמא של המשתמש
      const user = await Login.findOne({ name, password });
      if (!user) {
          return res.status(404).json({ message: "Incorrect password or user not found" });
      }

      await Login.findOneAndDelete({ name, password });
      res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal server error" });
  }
};




//עדכון פרטי משתמש מלבד שם - מזהה יחודי לכל אחד
let update_data = async (req, res) => {
  const { name, password, seminar, email, enterPassword } = req.body;

  try {
      // קבלת סיסמת ניהול מהקובץ .env
      const adminPassword = process.env.CODE_MANAGER;

      // חיפוש המשתמש לפי האימייל
      const user = await Login.findOne({name});

      // בדיקה אם הסיסמה שסופקה מתאימה לסיסמת המשתמש או סיסמת הניהול
      if (!user || (enterPassword !== user.password)) {
          if(enterPassword !== adminPassword)
          return res.status(404).json({ message: "User not found or incorrect password" });
      }

      // עדכון הפרטים
      user.email = email || user.email;
      user.password = password || user.password;
      user.seminar = seminar || user.seminar;
      await user.save();

      return res.status(200).json({ message: 'User updated successfully' });
  } catch (error) {
      console.error('Error in server: update', error);
      return res.status(500).json({ message: 'Error in the server. Try later' });
  }
};





module.exports = {
    sign_in,
    sign_up,
    delete_id,
    update_data,
    getAllUser,
    checkUserExists,
    getNameSemMail
};

