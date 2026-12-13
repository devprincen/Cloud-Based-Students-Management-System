// services/classService.js
// API calls for courses/subjects. Backend routes: /api/subjects
// (The frontend calls these "classes" because of the page names, but they map to the subjects API.)
//
// CHANGED: five bugs fixed in this file (see the CHANGED comments).

import api from './api';

// list all courses; filters are optional: { className, division }
// CHANGED (BUG 1): the parameter was spelled "fielters" but used as "filters", so this crashed with "filters is not defined"
export const getAllClasses = (filters = {}) =>
    api.get('/subjects', { params: filters }).then((res) => res.data);

// CHANGED (BUG 2): the URL used normal quotes ('...${id}'), so the id was never inserted. Template strings need backticks.
export const getClassById = (id) =>
    api.get(`/subjects/${id}`).then((res) => res.data);

// create : { courseName, courseCode , className, division, facultyId, description }
export const createClass = (data) =>
    api.post('/subjects', data).then((res) => res.data);

// CHANGED (BUG 3): was api.post with a broken URL. An update is a PUT. (If your subjectRoutes uses PATCH, change put -> patch.)
export const updateClass = (id, data) =>
    api.put(`/subjects/${id}`, data).then((res) => res.data);

// CHANGED (BUG 4): this was calling POST /students/${id} (the STUDENTS api!). Deleting a course must be DELETE /subjects/:id.
export const deleteClass = (id) =>
    api.delete(`/subjects/${id}`).then((res) => res.data);

// CHANGED (BUG 5): the URL started with /students/..., it must be /subjects/...
export const assignFaculty = (id, facultyId) =>
    api.patch(`/subjects/${id}/assign-faculty`, { facultyId }).then((res) => res.data);