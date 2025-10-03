<?php

namespace App\Form;

use App\Entity\Employee;
use App\Entity\Service;
use Symfony\Bridge\Doctrine\Form\Type\EntityType;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\IntegerType;
use Symfony\Component\Form\Extension\Core\Type\MoneyType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;

class ServiceForm extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('name', TextType::class, [
                'label' => 'Service Name',
                'attr' => [
                    'placeholder' => 'Enter service name',
                    'class' => 'input input-bordered w-full'
                ]
            ])
            ->add('duration', IntegerType::class, [
                'label' => 'Duration (minutes)',
                'attr' => [
                    'placeholder' => 'Enter duration in minutes',
                    'class' => 'input input-bordered w-full',
                    'min' => 1
                ]
            ])
            ->add('price', MoneyType::class, [
                'label' => 'Price',
                'currency' => 'EUR',
                'attr' => [
                    'placeholder' => 'Enter price',
                    'class' => 'input input-bordered w-full'
                ]
            ])
            ->add('employees', EntityType::class, [
                'class' => Employee::class,
                'choice_label' => 'firstname',
                'multiple' => true,
                'expanded' => false,
                'attr' => [
                    'class' => 'select select-bordered w-full',
                    'data-placeholder' => 'Select employees'
                ],
                'label' => 'Employees who provide this service'
            ])
        ;
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'data_class' => Service::class,
        ]);
    }
}
