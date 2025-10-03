<?php

namespace App\Controller\Admin;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Authentication\AuthenticationUtils;

#[Route('/admin')]
class DashboardController extends AbstractController
{

    #[Route('/', name: 'admin_redirect')]
    public function redirectToDashboard(): RedirectResponse
    {
        return $this->redirectToRoute('admin_dashboard');
    }

    #[Route(path: '/dashboard', name: 'admin_dashboard')]
    public function register(): Response {
        return $this->render('admin/dashboard.html.twig');
    }

}
