const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');
const { create } = require('../models/Issue');

chai.use(chaiHttp);

suite('Functional Tests', function() {
    let issueId;
    let testProject = 'qa_test_project';

    suite('POST /api/issues/:project', function() {
        test('Create an issue with every field', function(done) {
            chai.request(server)
                .post(`/api/issues/${testProject}`)
                .send({
                    issue_title: 'Create an issue',
                    issue_text: 'This issue created by function test',
                    created_by: 'QA',
                    assigned_to: 'Dev',
                    status_text: 'Open'
                })
                .end(function(err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.type, 'application/json');

                    assert.property(res.body, '_id');
                    issueId = res.body._id;

                    assert.equal(res.body.issue_title, 'Create an issue');
                    assert.equal(res.body.issue_text, 'This issue created by function test');

                    assert.isBoolean(res.body.open);
                    assert.equal(res.body.open, true);
                    assert.property(res.body, 'created_on');

                    done();
                });
        });

        test('Create an issue with only required field', function(done) {
            chai.request(server)
                .post(`/api/issues/${testProject}`)
                .send({
                    issue_title: 'Create an issue',
                })
                .end(function(err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.error, 'required field(s) missing');

                    done();
                });
        });

        test('Create an issue with missing required field', function(done) {
            chai.request(server)
                .post(`/api/issues/${testProject}`)
                .send({
                    issue_title: 'Create an issue',
                    created_by: 'QA',
                    assigned_to: 'Dev',
                    status_text: 'Open'
                })
                .end(function(err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.error, 'required field(s) missing');

                    done();
                });
        });
    });
    
    suite('GET /api/issues/:project', function() {
        test('View issues on a project', function(done) {
            chai.request(server)
                .get(`/api/issues/${testProject}`)
                .end(function(err, res) {
                    assert.equal(res.status, 200);
                    assert.property(res.body[0], 'issue_title');
                    assert.property(res.body[0], 'open');
                    done();
                });
        });
        
        test('View issues on a project with one filter', function(done) {
            chai.request(server)
                .get(`/api/issues/${testProject}`)
                .query({ assigned_to: 'Dev' })
                .end(function(err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body[0].assigned_to, 'Dev');
                    done();
                });
        });

        test('View issues on a project with multiple filters', function(done) {
            chai.request(server)
                .get(`/api/issues/${testProject}`)
                .query({ created_by: 'QA', open: true })
                .end(function(err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body[0].created_by, 'QA');
                    assert.equal(res.body[0].open, true);
                    done();
                });
        });
    });

    suite('PUT /api/issues/:project', function() {
        test('Update one field on an issue', function(done) {
            chai.request(server)
                .put(`/api/issues/${testProject}`)
                .send({
                    _id: issueId,
                    issue_text: 'Updated issue text'
                })
                .end(function(err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.result, 'successfully updated');
                    assert.equal(res.body._id, issueId);
                    done();
                });
        });
        
        test('Update multiple fields on an issue', function(done) {
            chai.request(server)
                .put(`/api/issues/${testProject}`)
                .send({
                    _id: issueId,
                    assigned_to: 'QA',
                    status_text: 'Closed',
                    open: false
                })
                .end(function(err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.result, 'successfully updated');
                    assert.equal(res.body._id, issueId);
                    done();
                });
        });

        test('Update an issue with missing _id', function(done) {
            chai.request(server)
                .put(`/api/issues/${testProject}`)
                .send({ issue_text: 'Missing ID' })
                .end(function(err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.error, 'missing _id');
                    done();
                });
        });

        test('Update an issue with no fields to update', function(done) {
            chai.request(server)
                .put(`/api/issues/${testProject}`)
                .send({ _id: issueId })
                .end(function(err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.error, 'no update field(s) sent');
                    assert.equal(res.body._id, issueId);
                    done();
                });
        });

        test('Update an issue with an invalid _id', function(done) {
            chai.request(server)
                .put(`/api/issues/${testProject}`)
                .send({
                    _id: '60c8712217c24f0000a6c024',
                    issue_text: 'Invalid ID'
                })
                .end(function(err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.error, 'could not update');
                    assert.equal(res.body._id, '60c8712217c24f0000a6c024');
                    done();
                });
        });
    });

    suite('DELETE /api/issues/:project', function() {
        
        test('Delete an issue', function(done) {
            assert.exists(issueId);

            chai.request(server)
                .delete(`/api/issues/${testProject}`)
                .send({ _id: issueId })
                .end(function(err, res) {
                    assert.equal(res.status, 200);

                    assert.equal(res.body.result, 'successfully deleted');
                    assert.equal(res.body._id, issueId);

                    done();
                });
        });

        test('Delete an issue with an invalid _id', function(done) {
            chai.request(server)
                .delete(`/api/issues/${testProject}`)
                .send({ _id: '60c8712217c24f0000a6c024' })
                .end(function(err, res) {
                    assert.equal(res.status, 200);

                    assert.equal(res.body.error, 'could not delete');

                    done();
                });
        });

        test('Delete an issue with missing _id', function(done) {
            chai.request(server)
                .delete(`/api/issues/${testProject}`)
                .send({  })
                .end(function(err, res) {
                    assert.equal(res.status, 200);

                    assert.equal(res.body.error, 'missing _id');

                    done();
                });
        });
    });
});
