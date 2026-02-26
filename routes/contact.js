const express = require('express');
const { body, validationResult } = require('express-validator');
const { query } = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Submit contact form (public endpoint)
router.post('/', [
    body('email').isEmail().normalizeEmail(),
    body('firstName').trim().notEmpty(),
    body('lastName').trim().notEmpty(),
    body('phone').trim().notEmpty(),
    body('country').trim().notEmpty(),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const {
            enquiryType,
            organization,
            firstName,
            lastName,
            email,
            phone,
            country,
            industryFocus,
            message,
            acceptPrivacy,
            receiveUpdates,
        } = req.body;

        // Insert contact submission
        const result = await query(
            `INSERT INTO contact_submissions 
            (enquiry_type, organization, first_name, last_name, email, phone, country, industry_focus, message, accept_privacy, receive_updates)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            RETURNING id, created_at`,
            [
                enquiryType || 'Organization',
                organization || null,
                firstName,
                lastName,
                email,
                phone,
                country,
                industryFocus || 'CNC machines',
                message || null,
                acceptPrivacy || false,
                receiveUpdates || false,
            ]
        );

        res.status(201).json({
            message: 'Contact form submitted successfully',
            submissionId: result.rows[0].id,
        });
    } catch (error) {
        console.error('Contact submission error:', error);
        res.status(500).json({ error: 'Failed to submit contact form' });
    }
});

// Get all contact submissions (protected - admin only)
router.get('/', authenticateToken, async (req, res) => {
    try {
        const { page = 1, limit = 20, search = '' } = req.query;
        const offset = (page - 1) * limit;

        let queryText = 'SELECT * FROM contact_submissions';
        let queryParams = [];
        let paramCount = 0;

        // Add search filter if provided
        if (search) {
            paramCount++;
            queryText += ` WHERE 
                first_name ILIKE $${paramCount} OR 
                last_name ILIKE $${paramCount} OR 
                email ILIKE $${paramCount} OR 
                organization ILIKE $${paramCount}`;
            queryParams.push(`%${search}%`);
        }

        queryText += ` ORDER BY created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
        queryParams.push(parseInt(limit), offset);

        const result = await query(queryText, queryParams);

        // Get total count
        let countQuery = 'SELECT COUNT(*) FROM contact_submissions';
        if (search) {
            countQuery += ` WHERE 
                first_name ILIKE $1 OR 
                last_name ILIKE $1 OR 
                email ILIKE $1 OR 
                organization ILIKE $1`;
        }
        const countResult = await query(countQuery, search ? [`%${search}%`] : []);

        res.json({
            submissions: result.rows,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: parseInt(countResult.rows[0].count),
                totalPages: Math.ceil(countResult.rows[0].count / limit),
            },
        });
    } catch (error) {
        console.error('Get submissions error:', error);
        res.status(500).json({ error: 'Failed to fetch contact submissions' });
    }
});

// Get single contact submission (protected - admin only)
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const result = await query(
            'SELECT * FROM contact_submissions WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Submission not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Get submission error:', error);
        res.status(500).json({ error: 'Failed to fetch contact submission' });
    }
});

// Delete contact submission (protected - admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const result = await query(
            'DELETE FROM contact_submissions WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Submission not found' });
        }

        res.json({ message: 'Submission deleted successfully' });
    } catch (error) {
        console.error('Delete submission error:', error);
        res.status(500).json({ error: 'Failed to delete contact submission' });
    }
});

module.exports = router;

