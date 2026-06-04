import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LayoutComponent } from './shared/layout/layout.component';
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule)
      },
      {
        path: 'districts',
        loadChildren: () => import('./features/districts/districts.module').then(m => m.DistrictsModule)
      },
      {
        path: 'stations',
        loadChildren: () => import('./features/stations/stations.module').then(m => m.StationsModule)
      },
      {
        path: 'excel-upload',
        loadChildren: () => import('./features/excel-upload/excel-upload.module').then(m => m.ExcelUploadModule)
      },
      {
        path: 'sos',
        loadChildren: () => import('./features/sos/sos.module').then(m => m.SosModule)
      },
      {
        path: 'profile',
        loadChildren: () => import('./features/profile/profile.module').then(m => m.ProfileModule)
      },
      {
        path: 'search',
        loadChildren: () => import('./features/search/search.module').then(m => m.SearchModule)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
