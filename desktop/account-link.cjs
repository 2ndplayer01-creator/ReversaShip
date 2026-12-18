// Keep the logical link but use the physical profile whose login just succeeded.
function linkVerifiedProfile(verified, previous) {
  if (!previous) return verified;
  if (previous.profileId && previous.profileId !== verified.profileId && !previous.disconnected) {
    throw Error('Esta conta já está vinculada. Confira o estado dela em Contas conectadas.');
  }
  const { disconnected, ...metadata } = previous;
  return { ...metadata, ...verified, id: previous.id };
}
module.exports = { linkVerifiedProfile };
