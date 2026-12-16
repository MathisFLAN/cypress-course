/// <reference types="cypress" />
// Active l'autocomplétion Cypress dans l'éditeur.

// cy.dataCy('nom') = cy.get('[data-cy=nom]') (voir cypress/support/commands.js).

describe('Lightbox', () => {

  // Recharge la page avant chaque test : chaque test part d'un état neuf.
  beforeEach(() => {
    cy.visit('src/lightbox.html');
  });

  // ---------- Fonctions utilitaires ----------

  // Clic sur l'image -> la lightbox s'ouvre.
  const openLightbox = () => {
    cy.dataCy('image').click();
    cy.dataCy('lightbox').should('be.visible');
  };

  // Clic sur le fond sombre (en dehors de la lightbox) -> elle se ferme.
  const closeLightbox = () => {
    cy.dataCy('lightbox-background').click('topLeft');
    cy.dataCy('lightbox').should('not.be.visible');
  };

  // Survol de l'image -> l'overlay (compteurs) s'affiche.
  const showOverlay = () => {
    cy.dataCy('image').trigger('mouseover');
    cy.dataCy('overlay').should('be.visible');
  };

  // Tape un commentaire et le publie.
  // On attend que le champ soit vidé, sinon le texte suivant se collerait à l'ancien.
  const publishComment = (text) => {
    cy.dataCy('comment-input').type(text);
    cy.dataCy('publish-button').should('be.enabled').click();
    cy.dataCy('comment-input').should('have.value', '');
  };

  // ---------- Test 1 ----------
  it('1 - ouvre la lightbox au clic sur l\'image', () => {
    cy.dataCy('lightbox').should('not.be.visible');

    cy.dataCy('image').click();
    cy.dataCy('lightbox').should('be.visible');
  });

  // ---------- Test 2 ----------
  it('2 - ferme la lightbox au clic en dehors de la lightbox', () => {
    openLightbox();

    cy.dataCy('lightbox-background').click('topLeft');
    cy.dataCy('lightbox').should('not.be.visible');
  });

  // ---------- Test 3 ----------
  it('3 - ajoute un "j\'aime" et met à jour les compteurs (overlay et lightbox)', () => {
    openLightbox();

    // Départ : 0 like, cœur vide.
    cy.dataCy('lightbox-likes-count').should('have.text', '0');
    cy.dataCy('like-button').should('be.visible');

    // Like -> 1, le cœur plein remplace le cœur vide.
    cy.dataCy('like-button').click();
    cy.dataCy('lightbox-likes-count').should('have.text', '1');
    cy.dataCy('dislike-button').should('be.visible');
    cy.dataCy('like-button').should('not.be.visible');

    // L'overlay affiche aussi 1.
    closeLightbox();
    showOverlay();
    cy.dataCy('overlay-likes-count').should('have.text', '1');
  });

  // ---------- Test 4 ----------
  it('4 - retire le "j\'aime" et met à jour les compteurs (overlay et lightbox)', () => {
    openLightbox();

    // On like d'abord pour pouvoir retirer ensuite.
    cy.dataCy('like-button').click();
    cy.dataCy('lightbox-likes-count').should('have.text', '1');

    // Retrait du like -> 0, retour au cœur vide.
    cy.dataCy('dislike-button').click();
    cy.dataCy('lightbox-likes-count').should('have.text', '0');
    cy.dataCy('like-button').should('be.visible');
    cy.dataCy('dislike-button').should('not.be.visible');

    // L'overlay affiche aussi 0.
    closeLightbox();
    showOverlay();
    cy.dataCy('overlay-likes-count').should('have.text', '0');
  });

  // ---------- Test 5 ----------
  it('5 - ajoute un commentaire', () => {
    openLightbox();

    publishComment('Cypress is awesome!');

    // Un commentaire, avec le bon texte et l'auteur "johndoe".
    cy.dataCy('comment').should('have.length', 1);
    cy.dataCy('comment-body').should('have.text', 'Cypress is awesome!');
    cy.dataCy('comment').should('contain', 'johndoe');

    cy.dataCy('comment-input').should('have.value', '');
  });

  // ---------- Test 6 ----------
  it('6 - impossible d\'ajouter un commentaire vide : "Publish" reste désactivé', () => {
    openLightbox();

    // Champ vide -> bouton désactivé.
    cy.dataCy('publish-button').should('be.disabled');

    // Texte tapé puis effacé -> le bouton redevient désactivé.
    cy.dataCy('comment-input').type('a');
    cy.dataCy('publish-button').should('be.enabled');
    cy.dataCy('comment-input').clear();
    cy.dataCy('publish-button').should('be.disabled');

    cy.dataCy('comment').should('not.exist');
  });

  // ---------- Test 7 ----------
  it('7 - cache puis réaffiche les commentaires', () => {
    openLightbox();
    publishComment('Cypress is awesome!');

    // Commentaires visibles, lien "Hide".
    cy.dataCy('comments').should('be.visible');
    cy.dataCy('toggle-comments').should('have.text', 'Hide 1 comment');

    // Clic -> commentaires cachés, lien "Show".
    cy.dataCy('toggle-comments').click();
    cy.dataCy('comments').should('not.be.visible');
    cy.dataCy('toggle-comments').should('have.text', 'Show 1 comment');

    // Nouveau clic -> ils réapparaissent.
    cy.dataCy('toggle-comments').click();
    cy.dataCy('comments').should('be.visible');
    cy.dataCy('toggle-comments').should('have.text', 'Hide 1 comment');
  });

  // ---------- Test 8 ----------
  it('8 - met à jour les compteurs de commentaires (overlay et lightbox)', () => {
    // Départ : 0 sur l'overlay.
    showOverlay();
    cy.dataCy('overlay-comments-count').should('have.text', '0');

    openLightbox();

    // Sans commentaire, le lien "Show / Hide" est caché.
    cy.dataCy('toggle-comments').should('not.be.visible');

    // 2 commentaires -> la lightbox affiche 2.
    publishComment('Premier commentaire');
    publishComment('Deuxième commentaire');
    cy.dataCy('toggle-comments').should('have.text', 'Hide 2 comments');

    // L'overlay affiche aussi 2.
    closeLightbox();
    showOverlay();
    cy.dataCy('overlay-comments-count').should('have.text', '2');
  });

  // ---------- Test 9 ----------
  it('9 - accorde "comment" au singulier ou au pluriel selon le nombre', () => {
    openLightbox();

    // 1 -> singulier.
    publishComment('Premier commentaire');
    cy.dataCy('toggle-comments').should('have.text', 'Hide 1 comment');

    // 2 -> pluriel.
    publishComment('Deuxième commentaire');
    cy.dataCy('toggle-comments').should('have.text', 'Hide 2 comments');

    // Suppression d'un commentaire -> retour au singulier.
    cy.dataCy('delete-comment').first().click();
    cy.dataCy('toggle-comments').should('have.text', 'Hide 1 comment');
  });

  // ---------- Test 10 ----------
  it('10 - écrit trois commentaires et supprime le deuxième avec sa croix', () => {
    openLightbox();

    publishComment('Premier commentaire');
    publishComment('Deuxième commentaire');
    publishComment('Troisième commentaire');
    cy.dataCy('comment').should('have.length', 3);

    // eq(1) = 2e commentaire (on compte à partir de 0) : on clique sur SA croix.
    cy.dataCy('comment').eq(1)
      .should('contain', 'Deuxième commentaire')
      .find('[data-cy=delete-comment]')
      .click();

    // Restent le 1er et le 3e, dans l'ordre.
    cy.dataCy('comment').should('have.length', 2);
    cy.dataCy('comment-body').eq(0).should('have.text', 'Premier commentaire');
    cy.dataCy('comment-body').eq(1).should('have.text', 'Troisième commentaire');
    cy.dataCy('lightbox').should('not.contain', 'Deuxième commentaire');
  });
});
