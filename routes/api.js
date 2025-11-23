'use strict';
const mongoose = require('mongoose');
const Issue = require('../models/Issue');

module.exports = function (app) {

  let projects = {};
  app.route('/api/issues/:project')
  
    .get(function (req, res){
      let project = req.params.project;
      
      let query = { project_name: project };

      for (const key in req.query) {
        if (req.query[key] !== undefined) {
          query[key] = req.query[key];
        }
      }

      Issue.find(query)
        .select('-__v')
        .then(issues => {
          res.json(issues);
        })
        .catch(err => {
          res.status(500).json({ error: 'could not retrieve issues' });
        });
    })
    
    .post(function (req, res){
      let project = req.params.project;
      
      const {
        issue_title,
        issue_text,
        created_by,
        assigned_to,
        status_text
      } = req.body

      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: "required field(s) missing" });
      }

      const newIssue = new Issue({
        project_name: project,
        issue_title,
        issue_text,
        created_by,
        assigned_to: assigned_to || "",
        status_text: status_text || "",
      });

      newIssue.save()
        .then(savedIssue => {
          res.json({
            _id: savedIssue._id,
            issue_title: savedIssue.issue_title,
            issue_text: savedIssue.issue_text,
            created_by: savedIssue.created_by,
            assigned_to: savedIssue.assigned_to,
            status_text: savedIssue.status_text,
            created_on: savedIssue.created_on,
            updated_on: savedIssue.updated_on,
            open: savedIssue.open 
          });
        })
        .catch(error => {
          res.status(500).json({ error: 'database save failed' });
        });
    })
    
    .put(function (req, res){
      let project = req.params.project;
      
      const { _id } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      const updates = {};
      let fieldsToUpdate = false;
      for (const key in req.body) {
        if (key !== '_id' && req.body[key] !== undefined && req.body[key] !== '') {
          updates[key] = req.body[key];
          fieldsToUpdate = true;
        }
      }

      if (!fieldsToUpdate) {
        return res.json({ error: 'no update field(s) sent', '_id': _id });
      }

      updates.updated_on = new Date();

      Issue.findOneAndUpdate(
        { _id: _id },
        { $set: updates },
        { new: true }
      )
      .then(updatedDoc => {
        if (!updatedDoc) {
          return res.json({ error: 'could not update', '_id': _id });
        }
        res.json({ result: 'successfully updated', '_id': updatedDoc._id });
      })
      .catch(err => {
        if (err.name === 'CastError' || err.kind === 'ObjectId') {
          return res.json({ error: 'could not update', '_id': _id });
        }
      });
    })
    
    .delete(function (req, res){
      let project = req.params.project;
      
      const { _id } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      Issue.deleteOne({ _id: _id })
        .then(result => {
          if (result.deletedCount === 0) {
            return res.json({ error: 'could not delete', '_id': _id });
          }
          res.json({ result: 'successfully deleted', '_id': _id });
        })
        .catch(err => {
          return res.json({ error: 'could not delete', '_id': _id });
        })
    });
    
};
