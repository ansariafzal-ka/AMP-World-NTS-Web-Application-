const express = require('express');
const router = express.Router();
const cmsRoutes = require('./cms.routes');
const examCenterRoutes = require('./examCenter.routes');

// Mount CMS routes under /cms
router.use('/cms', cmsRoutes);

// Mount Exam Centre Admin routes under /exam-centres
router.use('/exam-centres', examCenterRoutes);

module.exports = router;
