console.log("forumcontrollers"); // הודעה לבדוק שהקובץ נטען

const mongoose = require('mongoose');
const ForumPost = require('../models/forum'); // יש לוודא שהנתיב נכון
const jwt = require('jsonwebtoken'); // רק אם אתה משתמש ב-JWT בהקשרים אחרים בקוד שלך

// פונקציה ליצירת JWT (אם דרוש)
function generateJWTToken(user) {
  const token = jwt.sign({ id: user.id, name: user.name }, process.env.SECRET);
  return token;
}

// פונקציה להוספת פוסט
let add_post = async (req, res) => {
    const { name, post } = req.body;

    // בדוק שהפרמטרים נמסרו בבקשה
    if (!name || !post) {
        return res.status(400).json({ error: 'Name and post content are required' });
    }

    try {
        // יצירת פוסט חדש
        const newPost = new ForumPost({
            name,
            post
        });

        // שמירה למסד נתונים
        await newPost.save();

        // שליחת תגובה עם הפוסט שנשמר
        return res.status(201).json(newPost);
    } catch (error) {
        console.error('Error adding post:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// פונקציה לשליפת כל הפוסטים
// let get_all_post = async (req, res) => {
//     try {
//         // שליפת כל הפוסטים
//         const posts = await ForumPost.find({});

//         // שליחת תגובה עם הפוסטים
//         return res.status(200).json(posts);
//     } catch (error) {
//         console.error('Error fetching posts:', error);
//         return res.status(500).json({ error: 'Internal server error' });
//     }
// };

let get_all_post = async (req, res) => {
    try {
        // שליפת כל הפוסטים, מיין לפי תאריך מהחדש לישן
        const posts = await ForumPost.find({}).sort({ createdAt: -1 });

        // שליחת תגובה עם הפוסטים
        return res.status(200).json(posts);
    } catch (error) {
        console.error('Error fetching posts:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

require('dotenv').config(); // לוודא שאתה טוען את קובץ הסביבה


// פונקציה למחיקת פוסט
let delete_post = async (req, res) => {
    const { postId, password } = req.body; // קרוא את postId ו-password מתוך גוף הבקשה

    try {
        // בדוק אם הסיסמה נכונה
        if (password !== process.env.CODE_MANAGER) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        // מחק את הפוסט מהמסד נתונים
        const result = await ForumPost.findByIdAndDelete(postId);
        if (!result) {
            return res.status(404).json({ error: 'Post not found' });
        }

        // שלח תגובה עם הצלחה
        return res.status(200).json({ message: 'Post deleted successfully' });
    } catch (error) {
        console.error('Error deleting post:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};



module.exports = {
    add_post,
    get_all_post,
    delete_post
};
