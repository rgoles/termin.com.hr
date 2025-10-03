<?php

namespace App\Controller\Admin;

use App\Entity\Employee;
use App\Form\EmployeeForm;
use App\Repository\EmployeeRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Contracts\Translation\TranslatorInterface;

#[Route('/admin/employee')]
final class EmployeeController extends AbstractController
{
    public function __construct(
        private TranslatorInterface $translator
    ) {
    }

    #[Route(name: 'app_admin_employee_index', methods: ['GET'])]
    public function index(EmployeeRepository $employeeRepository): Response
    {
        // Get the current user's company
        $user = $this->getUser();
        $company = $user->getCompany();

        if (!$company) {
            $this->addFlash('error', 'You need to set up your company first.');
            return $this->redirectToRoute('app_admin_company');
        }

        // Get employees for the current company only
        $employees = $employeeRepository->findBy(['company' => $company]);

        // Transform employees to array for the grid
        $employeesData = array_map(function(Employee $employee) {
            return [
                'id' => $employee->getId(),
                'firstname' => $employee->getFirstname(),
                'email' => $employee->getEmail(),
            ];
        }, $employees);

        // Translations for the grid
        $translations = [
            'edit' => $this->translator->trans('edit', [], 'messages'),
            'delete' => $this->translator->trans('delete', [], 'messages'),
            'confirmDelete' => $this->translator->trans('Are you sure you want to delete this item?', [], 'messages'),
            'noRecords' => $this->translator->trans('no records found', [], 'messages'),
            'search' => $this->translator->trans('Search', [], 'messages'),
        ];

        return $this->render('admin/employee/index.html.twig', [
            'employeesData' => $employeesData,
            'translations' => $translations
        ]);
    }

    #[Route('/new', name: 'app_admin_employee_new', methods: ['GET', 'POST'])]
    public function new(Request $request, EntityManagerInterface $entityManager): Response
    {
        // Get the current user's company
        $user = $this->getUser();
        $company = $user->getCompany();

        if (!$company) {
            // Handle the case where the user doesn't have a company
            $this->addFlash('error', 'You need to set up your company first.');
            return $this->redirectToRoute('app_admin_company');
        }

        $employee = new Employee();
        // Set the company directly on the employee
        $employee->setCompany($company);

        $form = $this->createForm(EmployeeForm::class, $employee);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            // Make sure the company is still set (in case something changed during form handling)
            $employee->setCompany($company);

            $entityManager->persist($employee);
            $entityManager->flush();

            return $this->redirectToRoute('app_admin_employee_index', [], Response::HTTP_SEE_OTHER);
        }

        return $this->render('admin/employee/new.html.twig', [
            'employee' => $employee,
            'form' => $form,
        ]);
    }

    #[Route('/{id}', name: 'app_admin_employee_show', methods: ['GET'])]
    public function show(Employee $employee): Response
    {
        return $this->render('admin/employee/show.html.twig', [
            'employee' => $employee,
        ]);
    }

    #[Route('/{id}/edit', name: 'app_admin_employee_edit', methods: ['GET', 'POST'])]
    public function edit(Request $request, Employee $employee, EntityManagerInterface $entityManager): Response
    {
        // Get the current user's company
        $user = $this->getUser();
        $company = $user->getCompany();

        // Security check: ensure the employee belongs to the current user's company
        if ($employee->getCompany()->getId() !== $company->getId()) {
            throw $this->createAccessDeniedException('You cannot edit employees from other companies');
        }

        $form = $this->createForm(EmployeeForm::class, $employee);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            // Ensure the company hasn't been changed
            $employee->setCompany($company);

            $entityManager->flush();

            return $this->redirectToRoute('app_admin_employee_index', [], Response::HTTP_SEE_OTHER);
        }

        return $this->render('admin/employee/edit.html.twig', [
            'employee' => $employee,
            'form' => $form,
        ]);
    }

    #[Route('/{id}', name: 'app_admin_employee_delete', methods: ['POST'])]
    public function delete(Request $request, Employee $employee, EntityManagerInterface $entityManager): Response
    {
        if ($this->isCsrfTokenValid('delete'.$employee->getId(), $request->getPayload()->getString('_token'))) {
            $entityManager->remove($employee);
            $entityManager->flush();
        }

        return $this->redirectToRoute('app_admin_employee_index', [], Response::HTTP_SEE_OTHER);
    }
}
