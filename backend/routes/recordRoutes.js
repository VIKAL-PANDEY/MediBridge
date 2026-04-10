const express = require('express');
const router = express.Router();
const { uploadRecord, getRecords, deleteRecord, shareRecord } = require('../controllers/recordController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../utils/config/multer');

router.post('/upload', protect, authorize('patient'), upload.single('file'), uploadRecord);
router.get('/get', protect, authorize('patient'), getRecords);
router.delete('/:id', protect, authorize('patient'), deleteRecord);
router.put('/:id/share', protect, authorize('patient'), shareRecord);

module.exports = router;
