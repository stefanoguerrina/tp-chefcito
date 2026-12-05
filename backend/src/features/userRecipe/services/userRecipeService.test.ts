// Regresión de guardados: desguardar una receta no debe borrar las reseñas del usuario.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createUserRecipe, deleteUserRecipe, getUserRecipe } from './userRecipeService.js';
import { userRecipeRepository } from '../repository/userRecipeRepository.js';
import { recipeRepository } from '../../recipe/repository/recipeRepository.js';

vi.mock('../repository/userRecipeRepository.js', () => ({
  userRecipeRepository: {
    findOne: vi.fn(), countReviews: vi.fn(), update: vi.fn(), delete: vi.fn(), create: vi.fn(),
  },
}));
vi.mock('../../recipe/repository/recipeRepository.js', () => ({
  recipeRepository: { findById: vi.fn() },
}));

const USER_ID = 2;
const RECIPE_ID = 10;

// El service solo necesita el estado del vínculo; las relaciones incluidas no intervienen.
const mockSavedRow = (isSaved: boolean) => {
  vi.mocked(userRecipeRepository.findOne).mockResolvedValue(
    { idUser: USER_ID, idRecipe: RECIPE_ID, isSaved } as NonNullable<Awaited<ReturnType<typeof userRecipeRepository.findOne>>>
  );
};

describe('guardados y reseñas', () => {
  beforeEach(() => vi.resetAllMocks());

  it('desguarda sin eliminar el vínculo cuando tiene reseñas', async () => {
    mockSavedRow(true);
    vi.mocked(userRecipeRepository.countReviews).mockResolvedValue(1);

    expect(await deleteUserRecipe(USER_ID, RECIPE_ID)).toEqual({ ok: true });
    expect(userRecipeRepository.update).toHaveBeenCalledWith(USER_ID, RECIPE_ID, { isSaved: false });
    expect(userRecipeRepository.delete).not.toHaveBeenCalled();
  });

  it('puede eliminar el vínculo si no tiene reseñas', async () => {
    mockSavedRow(true);
    vi.mocked(userRecipeRepository.countReviews).mockResolvedValue(0);

    expect(await deleteUserRecipe(USER_ID, RECIPE_ID)).toEqual({ ok: true });
    expect(userRecipeRepository.delete).toHaveBeenCalledWith(USER_ID, RECIPE_ID);
    expect(userRecipeRepository.update).not.toHaveBeenCalled();
  });

  it('no vuelve a desguardar un vínculo conservado por una reseña', async () => {
    mockSavedRow(false);

    expect(await deleteUserRecipe(USER_ID, RECIPE_ID)).toEqual({ ok: false, reason: 'not_found' });
    expect(userRecipeRepository.countReviews).not.toHaveBeenCalled();
    expect(userRecipeRepository.delete).not.toHaveBeenCalled();
  });

  it('rechaza desguardar un vínculo inexistente', async () => {
    vi.mocked(userRecipeRepository.findOne).mockResolvedValue(null);

    expect(await deleteUserRecipe(USER_ID, RECIPE_ID)).toEqual({ ok: false, reason: 'not_found' });
    expect(userRecipeRepository.countReviews).not.toHaveBeenCalled();
    expect(userRecipeRepository.update).not.toHaveBeenCalled();
    expect(userRecipeRepository.delete).not.toHaveBeenCalled();
  });

  it('no presenta como guardada una receta cuyo vínculo solo conserva la reseña', async () => {
    mockSavedRow(false);

    expect(await getUserRecipe(USER_ID, RECIPE_ID)).toEqual({ ok: false, reason: 'not_found' });
  });

  it('vuelve a guardar reutilizando el vínculo de la reseña', async () => {
    mockSavedRow(false);
    vi.mocked(recipeRepository.findById).mockResolvedValue(
      { id: RECIPE_ID } as NonNullable<Awaited<ReturnType<typeof recipeRepository.findById>>>
    );

    expect((await createUserRecipe(USER_ID, RECIPE_ID, {})).ok).toBe(true);
    expect(userRecipeRepository.update).toHaveBeenCalledWith(USER_ID, RECIPE_ID, { isSaved: true });
    expect(userRecipeRepository.create).not.toHaveBeenCalled();
  });
});
