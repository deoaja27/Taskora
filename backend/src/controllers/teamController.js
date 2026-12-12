import {
  createTeam,
  deleteTeam,
  getTeamDetail,
  listJoinRequests,
  listMyTeams,
  previewTeamByInviteCode,
  regenerateInviteCode,
  requestJoinTeam,
  reviewJoinRequest,
  updateTeam,
} from '../services/teamService.js';
import {
  listTeamMembers,
  removeTeamMember,
  updateMemberRole,
} from '../services/teamMemberService.js';

export async function getMyTeams(req, res, next) {
  try {
    const teams = await listMyTeams(req.user.id);
    res.status(200).json({ teams });
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const team = await createTeam(req.user.id, req.body || {});
    res.status(201).json({
      message: 'Team created successfully',
      team,
    });
  } catch (error) {
    next(error);
  }
}

export async function getOne(req, res, next) {
  try {
    const team = await getTeamDetail(
      req.teamMembership.teamId,
      req.teamMembership.role
    );
    res.status(200).json({ team });
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const team = await updateTeam(req.teamMembership.teamId, req.body || {});
    res.status(200).json({
      message: 'Team updated successfully',
      team,
    });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    await deleteTeam(req.teamMembership.teamId);
    res.status(200).json({
      message: 'Team deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}

export async function regenerateInvite(req, res, next) {
  try {
    const result = await regenerateInviteCode(req.teamMembership.teamId);
    res.status(200).json({
      message: 'Invitation code regenerated successfully',
      invite_code: result.invite_code,
    });
  } catch (error) {
    next(error);
  }
}

export async function previewByCode(req, res, next) {
  try {
    const team = await previewTeamByInviteCode(req.user.id, req.query?.code);
    res.status(200).json({ team });
  } catch (error) {
    next(error);
  }
}

export async function joinTeam(req, res, next) {
  try {
    const data = await requestJoinTeam(req.user.id, req.body?.invite_code);
    res.status(201).json({
      message: 'Join request submitted and waiting for approval',
      ...data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getJoinRequests(req, res, next) {
  try {
    const requests = await listJoinRequests(req.teamMembership.teamId);
    res.status(200).json({ requests });
  } catch (error) {
    next(error);
  }
}

export async function reviewRequest(req, res, next) {
  try {
    const request = await reviewJoinRequest(
      req.teamMembership.teamId,
      req.params.requestId,
      req.user.id,
      req.body?.action
    );
    res.status(200).json({
      message: `Join request ${request.status}`,
      request,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMembers(req, res, next) {
  try {
    const members = await listTeamMembers(req.teamMembership.teamId);
    res.status(200).json({ members });
  } catch (error) {
    next(error);
  }
}

export async function changeMemberRole(req, res, next) {
  try {
    const member = await updateMemberRole(
      req.teamMembership.teamId,
      req.params.userId,
      req.user.id,
      req.body?.role
    );
    res.status(200).json({
      message: 'Member role updated successfully',
      member,
    });
  } catch (error) {
    next(error);
  }
}

export async function kickMember(req, res, next) {
  try {
    await removeTeamMember(
      req.teamMembership.teamId,
      req.params.userId,
      req.teamMembership.role
    );
    res.status(200).json({
      message: 'Member removed from team successfully',
    });
  } catch (error) {
    next(error);
  }
}
