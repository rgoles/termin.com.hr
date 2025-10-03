<?php

namespace App\Controller\Admin;

use App\Entity\Company;
use App\Form\CompanyForm;
use App\Repository\CompanyRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/admin/company')]
final class CompanyController extends AbstractController
{

    #[Route('/', name: 'app_admin_company', methods: ['GET', 'POST'])]
    public function edit(#[CurrentUser] $user, Request $request, EntityManagerInterface $entityManager): Response
    {
        $company = $user->getCompany();
        $isNewCompany = false;

        if(!$company) {
            $company = new Company();
            $isNewCompany = true;
        }

        $form = $this->createForm(CompanyForm::class, $company);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            if ($isNewCompany) {
                // Persist new entity
                $entityManager->persist($company);

                // Associate company with user
                $user->setCompany($company);
            }

            $entityManager->flush();

            $this->addFlash('success', 'Company information has been saved successfully.');

            return $this->redirectToRoute('app_admin_company');
        }

        return $this->render('admin/company/edit.html.twig', [
            'company' => $company,
            'form' => $form,
        ]);
    }
}
